package application.dev.service;

import application.dev.model.OrdemDeServico;
import application.dev.model.Usuario;
import application.dev.repository.OrdemDeServicoRepository;
import application.dev.repository.UsuarioRepository;
import application.dev.request.PagamentoComCartaoRequest;
import application.dev.request.PagamentoComPixRequest;
import com.mercadopago.client.payment.PaymentClient;
import com.mercadopago.client.payment.PaymentCreateRequest;
import com.mercadopago.client.payment.PaymentPayerRequest;
import com.mercadopago.client.common.IdentificationRequest;
import com.mercadopago.exceptions.MPApiException;
import com.mercadopago.exceptions.MPException;
import com.mercadopago.resources.payment.Payment;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.math.RoundingMode;

@Service
public class MercadoPagoService {
    @Autowired
    private UsuarioService usuarioService;

    @Autowired
    private OrdemDeServicoRepository ordemDeServicoRepository;
    @Autowired
    private UsuarioRepository usuarioRepository;

    public Payment pagarComPix(PagamentoComPixRequest pagamento) throws MPApiException, MPException {
        // Buscar o usuário
        Usuario usuario = usuarioRepository.findById(Long.parseLong(pagamento.usuarioId())).orElse(new Usuario());
        if (usuario == null) {
            throw new IllegalArgumentException("Usuário não encontrado");
        }

        // Buscar as ordens de serviço pelos IDs (separados por vírgula)
        String[] pedidoIds = pagamento.pedidoId().split(",");
        BigDecimal valorTotal = BigDecimal.ZERO;
        StringBuilder descricao = new StringBuilder("Pagamento Detours Informática - PIX - OS: ");

        for (String pedidoIdStr : pedidoIds) {
            Long pedidoId = Long.parseLong(pedidoIdStr.trim());
            OrdemDeServico ordem = ordemDeServicoRepository.findById(pedidoId)
                    .orElseThrow(() -> new IllegalArgumentException("Ordem de Serviço com ID " + pedidoId + " não encontrada"));
            
            if (ordem.getValorOrcamento() != null && ordem.getValorOrcamento().getValor() != null) {
                valorTotal = valorTotal.add(ordem.getValorOrcamento().getValor());
            }
            
            if (descricao.length() > 0) {
                descricao.append(", ");
            }
            descricao.append(pedidoId);
        }

        valorTotal = valorTotal.setScale(2, RoundingMode.HALF_UP);

        // Criar requisição de pagamento PIX
        PaymentPayerRequest payer = PaymentPayerRequest.builder()
                .email(usuario.getEmail())
                .build();

        PaymentCreateRequest paymentCreateRequest = PaymentCreateRequest.builder()
                .transactionAmount(valorTotal)
                .description(descricao.toString())
                .paymentMethodId("pix")
                .payer(payer)
                .build();

        PaymentClient client = new PaymentClient();
        Payment payment = client.create(paymentCreateRequest);

        return payment;
    }

    public Payment pagarComCartao(PagamentoComCartaoRequest request) throws MPException, MPApiException {
        PaymentPayerRequest.PaymentPayerRequestBuilder payerBuilder = PaymentPayerRequest.builder()
                .email(request.payerEmail());

        if (request.payerFirstName() != null && !request.payerFirstName().isBlank()) {
            payerBuilder.firstName(request.payerFirstName());
        }
        if (request.payerLastName() != null && !request.payerLastName().isBlank()) {
            payerBuilder.lastName(request.payerLastName());
        }
        if (request.payerIdentificationType() != null && request.payerIdentificationNumber() != null
                && !request.payerIdentificationNumber().isBlank()) {
            IdentificationRequest ident = IdentificationRequest.builder()
                    .type(request.payerIdentificationType())
                    .number(request.payerIdentificationNumber())
                    .build();
            payerBuilder.identification(ident);
        }

        PaymentPayerRequest payer = payerBuilder.build();

        PaymentCreateRequest.PaymentCreateRequestBuilder paymentRequestBuilder = PaymentCreateRequest.builder()
                .transactionAmount(request.valorTotal())
                .token(request.tokenCartao())
                .description("Pedido " + request.pedidoId())
                .installments(request.metodoPagamento().equals("credit_card") ? request.parcelas() : 1)
                .paymentMethodId(request.bandeira())
                .payer(payer)
                .binaryMode(true);

        // Adicionar issuerId apenas se não estiver vazio e for um número válido
        if (request.issuerId() != null && !request.issuerId().trim().isEmpty()) {
            try {
                Long issuerIdLong = Long.parseLong(request.issuerId().trim());
                paymentRequestBuilder.issuerId(issuerIdLong.toString());
            } catch (NumberFormatException e) {
                // Se não for um número válido, não adiciona o issuerId
                System.out.println("IssuerId inválido, ignorando: " + request.issuerId());
            }
        }

        PaymentCreateRequest paymentRequest = paymentRequestBuilder.build();

        return new PaymentClient().create(paymentRequest);
    }

}
