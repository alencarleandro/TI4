package application.dev.service;

import application.dev.enums.StatusOrdem;
import application.dev.interfaces.ICrudService;
import application.dev.model.Endereco;
import application.dev.model.ItemDePeca;
import application.dev.model.ItemDeServico;
import application.dev.model.OrdemDeServico;
import application.dev.repository.EnderecoRepository;
import application.dev.repository.ItemDePecaRepository;
import application.dev.repository.ItemDeServicoRepository;
import application.dev.repository.OrdemDeServicoRepository;
import application.dev.repository.ServicoRepository;
import application.dev.repository.PecaRepository;
import application.dev.repository.UsuarioRepository;
import application.dev.util.Dinheiro;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import application.dev.model.Usuario;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class OrdemDeServicoService implements ICrudService<OrdemDeServico, OrdemDeServicoRepository> {

    private final OrdemDeServicoRepository repository;
    private final ItemDeServicoRepository itemDeServicoRepository;
    private final ItemDePecaRepository itemDePecaRepository;
    private final ServicoRepository servicoRepository;
    private final PecaRepository pecaRepository;
    private final EnderecoRepository enderecoRepository;
    private final UsuarioRepository usuarioRepository;
    private final EmailService emailService;

    @Override
    public OrdemDeServico montarEntidade(Map<String, Object> request) {
        OrdemDeServico entidade;

        if (request.containsKey("id")) {
            Long id = Long.parseLong(request.get("id").toString());
            entidade = repository.findById(id)
                    .orElseThrow(() -> new IllegalArgumentException("Ordem de Serviço com ID " + id + " não encontrada"));
        } else {
            entidade = new OrdemDeServico();
        }

        request.forEach((chave, valor) -> {
            if (valor != null && !valor.toString().isEmpty()) {
                switch (chave) {
                    case "descricao" -> entidade.setDescricao(valor.toString());
                    case "isOrcamento" -> entidade.setOrcamento(Boolean.parseBoolean(valor.toString()));
                    case "isAprovado" -> entidade.setAprovado(Boolean.parseBoolean(valor.toString()));
                    case "isFinalizada" -> entidade.setFinalizada(Boolean.parseBoolean(valor.toString()));
                    case "dataPrevistaEntrega" -> entidade.setDataPrevistaEntrega(LocalDate.parse(valor.toString()));
                    case "valorOrcamento" -> entidade.setValorOrcamento(new Dinheiro(valor.toString()));
                    case "observacoesAdmin" -> entidade.setObservacoesAdmin(valor.toString());
                    case "endereco" -> entidade.setEndereco(enderecoRepository.getReferenceById(Long.parseLong(valor.toString())));
                    case "status" -> {
                        StatusOrdem novoStatus = StatusOrdem.valueOf(valor.toString());
                        entidade.setStatus(novoStatus);

                        if (entidade.getUsuario() != null && entidade.getUsuario().getEmail() != null) {
                            String assunto = "Atualização de Status da Ordem de Serviço #" + entidade.getId();
                            String corpo = "Olá " + entidade.getUsuario().getNome() + ",\n\n"
                                    + "O status da sua ordem de serviço foi atualizado para: " + novoStatus + ".\n"
                                    + "Data prevista de entrega: " + (entidade.getDataPrevistaEntrega() != null ? entidade.getDataPrevistaEntrega() : "Não informada") + "\n\n"
                                    + "Atenciosamente,\nEquipe Detours";
                            emailService.enviarEmailTexto(entidade.getUsuario().getEmail(), assunto, corpo);
                        }
                    }
                }
            }
        });

        if (request.containsKey("itensDeServico")) {
            List<Map<String, Object>> itensServico = (List<Map<String, Object>>) request.get("itensDeServico");
            entidade.getItensDeServico().clear();
            for (Map<String, Object> item : itensServico) {
                ItemDeServico novoItem = new ItemDeServico();
                novoItem.setServico(servicoRepository.getReferenceById(Long.parseLong(item.get("servico").toString())));
                novoItem.setQuantidade(Integer.parseInt(item.get("quantidade").toString()));
                novoItem.setOrdemDeServico(entidade);
                entidade.getItensDeServico().add(novoItem);
            }
        }

        if (request.containsKey("itensDePeca")) {
            List<Map<String, Object>> itensPeca = (List<Map<String, Object>>) request.get("itensDePeca");
            entidade.getItensDePeca().clear();
            for (Map<String, Object> item : itensPeca) {
                ItemDePeca novaPeca = new ItemDePeca();
                novaPeca.setPeca(pecaRepository.getReferenceById(Long.parseLong(item.get("peca").toString())));
                novaPeca.setQuantidade(Integer.parseInt(item.get("quantidade").toString()));
                if (item.containsKey("valor")) {
                    novaPeca.setValor(new Dinheiro(item.get("valor").toString()));
                }
                novaPeca.setOrdemDeServico(entidade);
                entidade.getItensDePeca().add(novaPeca);
            }
        }

        return entidade;
    }

    @Override
    public OrdemDeServicoRepository getRepository() {
        return repository;
    }

    @Override
    public String getEntityName() {
        return "Ordem de Serviço";
    }

    public ResponseEntity<Map<String, Object>> solicitarOrcamento(Map<String, Object> request) {
        try {
            Long usuarioId = Long.parseLong(request.get("usuarioId").toString());
            Long servicoId = Long.parseLong(request.get("servicoId").toString());
            Long enderecoId = Long.parseLong(request.get("enderecoId").toString());

            Usuario usuario = usuarioRepository.getReferenceById(usuarioId);
            Endereco endereco = enderecoRepository.getReferenceById(enderecoId);

            OrdemDeServico novaOS = new OrdemDeServico();

            novaOS.setUsuario(usuario);
            novaOS.setEndereco(endereco);

            ItemDeServico itemServico = new ItemDeServico();
            itemServico.setServico(servicoRepository.getReferenceById(servicoId));
            itemServico.setQuantidade(1);
            itemServico.setOrdemDeServico(novaOS);
            novaOS.getItensDeServico().add(itemServico);

            novaOS.setDescricao((String) request.get("descricao"));
            novaOS.setOrcamento(true);
            novaOS.setAprovado(false);
            novaOS.setFinalizada(false);
            novaOS.setStatus(StatusOrdem.NOVA);

            repository.save(novaOS);

            return ResponseEntity.ok(Map.of("success", true, "message", "Solicitação de orçamento criada com sucesso."));

        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", "Erro ao registrar Ordem de Serviço: " + e.getMessage()));
        }
    }

    public ResponseEntity<Map<String, Object>> aprovarOrcamento(long id, Map<String, Object> request) {
        request.put("id", id);
        request.put("isAprovado", true);
        return m_update(request);
    }

    public ResponseEntity<Map<String, Object>> recusarOrcamento(long id, Map<String, Object> request) {
        request.put("id", id);
        request.put("isAprovado", false);
        request.put("status", "RECUSADO");
        return m_update(request);
    }

    public ResponseEntity<Map<String, Object>> cancelarOrcamento(long id, Map<String, Object> request) {
        request.put("id", id);
        request.put("status", "CANCELADO");
        return m_update(request);
    }

    public ResponseEntity<Map<String, Object>> aceitarOrcamento(long id) {
        OrdemDeServico ordem = repository.findById(id)
                .orElseThrow(() -> new IllegalArgumentException("Ordem de Serviço não encontrada"));

        ordem.setOrcamento(false);
        ordem.setStatus(StatusOrdem.AGUARDANDO_PAGAMENTO);

        repository.save(ordem);

        return ResponseEntity.ok(Map.of(
                "success", true,
                "message", "Orçamento aceito. Proceda para o carrinho para finalizar o pagamento."
        ));
    }

    public ResponseEntity<Map<String, Object>> finalizarPagamento(long id) {
        try {
            OrdemDeServico ordem = repository.findById(id)
                    .orElseThrow(() -> new IllegalArgumentException("Ordem de Serviço não encontrada"));

            if (ordem.getStatus() != StatusOrdem.AGUARDANDO_PAGAMENTO) {
                return ResponseEntity.badRequest().body(Map.of("success", false, "message", "Este pedido não está aguardando pagamento."));
            }

            ordem.setStatus(StatusOrdem.EM_EXECUCAO);
            repository.save(ordem);

            // ================================================================
            // INÍCIO DA LÓGICA DE E-MAIL
            // ================================================================
            try {
                Usuario usuario = ordem.getUsuario();
                if (usuario != null && usuario.getEmail() != null) {
                    String para = usuario.getEmail();
                    String nomeCliente = usuario.getNome();
                    String osId = String.valueOf(ordem.getId());

                    String assunto = "Sua Ordem de Serviço está em execução!";
                    String corpo = "Olá, " + nomeCliente + ". O pagamento da OS #" + osId + " foi confirmado e ela já está em execução.";

                    emailService.enviarEmailTexto(para, assunto, corpo);
                }
            } catch (Exception e) {
                e.printStackTrace();
            }
            // ================================================================
            // FIM DA LÓGICA DE E-MAIL
            // ================================================================

            return ResponseEntity.ok(Map.of("success", true, "message", "Pagamento confirmado! Seu pedido está em execução."));

        } catch (Exception e) {
            return ResponseEntity.badRequest().body(Map.of("success", false, "message", e.getMessage()));
        }
    }

    public ResponseEntity<Map<String, Object>> listarPorStatus(boolean isOrcamento, boolean isAprovado) {
        List<OrdemDeServico> lista = repository.findAll().stream()
                .filter(o -> o.isOrcamento() == isOrcamento && o.isAprovado() == isAprovado)
                .collect(Collectors.toList());

        return ResponseEntity.ok(Map.of(
                "success", true,
                "lista", lista
        ));
    }

    public ResponseEntity<Map<String, Object>> listarPorUsuario(long usuarioId) {
        List<OrdemDeServico> lista = repository.findAll().stream()
                .filter(o -> o.getUsuario() != null && o.getUsuario().getId() == usuarioId)
                .collect(Collectors.toList());

        return ResponseEntity.ok(Map.of(
                "success", true,
                "lista", lista
        ));
    }

    public ResponseEntity<Map<String, Object>> m_listar_servicos(long ordemId) {
        OrdemDeServico ordem = repository.findById(ordemId)
                .orElseThrow(() -> new IllegalArgumentException("Ordem de Serviço não encontrada"));
        return ResponseEntity.ok(Map.of("success", true, "lista", ordem.getItensDeServico()));
    }

    public ResponseEntity<Map<String, Object>> m_listar_pecas(long ordemId) {
        OrdemDeServico ordem = repository.findById(ordemId)
                .orElseThrow(() -> new IllegalArgumentException("Ordem de Serviço não encontrada"));
        return ResponseEntity.ok(Map.of("success", true, "lista", ordem.getItensDePeca()));
    }


    public ResponseEntity<Map<String, Object>> atualizarStatusAdmin(Map<String, Object> request) {
        try {
            Number idAsNumber = (Number) request.get("id");
            Long id = idAsNumber.longValue();

            OrdemDeServico ordem = repository.findById(id)
                    .orElseThrow(() -> new IllegalArgumentException("Ordem de Serviço não encontrada"));

            StatusOrdem novoStatus = null;

            if (request.containsKey("status")) {
                novoStatus = StatusOrdem.valueOf(request.get("status").toString());
                ordem.setStatus(novoStatus);
            }

            if (request.containsKey("dataPrevistaEntrega") && request.get("dataPrevistaEntrega") != null && !request.get("dataPrevistaEntrega").toString().isEmpty()) {
                ordem.setDataPrevistaEntrega(LocalDate.parse(request.get("dataPrevistaEntrega").toString()));
            }

            repository.save(ordem);

            // ================================================================
            // INÍCIO DA LÓGICA DE E-MAIL
            // ================================================================
            if (novoStatus != null && ordem.getUsuario() != null && ordem.getUsuario().getEmail() != null) {

                String para = ordem.getUsuario().getEmail();
                String assunto = "";
                String corpo = "";
                boolean enviarEmail = true;
                String nomeCliente = ordem.getUsuario().getNome();
                String osId = String.valueOf(ordem.getId());

                switch (novoStatus) {
                    case EM_ANALISE:
                        assunto = "Sua Ordem de Serviço está em análise!";
                        corpo = "Olá, " + nomeCliente + ". Sua OS #" + osId + " está em análise.";
                        break;

                    case PRONTA:
                        assunto = "Sua Ordem de Serviço está pronta!";
                        corpo = "Olá, " + nomeCliente + ". Boas notícias! Sua OS #" + osId + " está pronta para entrega.";
                        break;

                    case ENTREGUE:
                        assunto = "Sua Ordem de Serviço foi entregue!";
                        corpo = "Olá, " + nomeCliente + ". Sua OS #" + osId + " foi marcada como entregue. Obrigado!";
                        break;

                    case CANCELADO:
                        assunto = "Sua Ordem de Serviço foi cancelada.";
                        corpo = "Olá, " + nomeCliente + ". Sua OS #" + osId + " foi cancelada.";
                        break;

                    case EM_EXECUCAO:
                        assunto = "Sua Ordem de Serviço está em execução!";
                        corpo = "Olá, " + nomeCliente + ". Sua OS #" + osId + " está em execução.";
                        break;

                    default:
                        enviarEmail = false;
                        break;
                }

                if (enviarEmail) {
                    emailService.enviarEmailTexto(para, assunto, corpo);
                }
            }
            // ================================================================
            // FIM DA LÓGICA DE E-MAIL
            // ================================================================

            return ResponseEntity.ok(Map.of("success", true, "message", "Ordem de Serviço atualizada com sucesso."));

        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500).body(Map.of("success", false, "message", "Erro interno ao atualizar Ordem de Serviço: " + e.getMessage()));
        }
    }
}