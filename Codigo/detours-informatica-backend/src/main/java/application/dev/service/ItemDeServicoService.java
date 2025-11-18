package application.dev.service;

import application.dev.enums.ENaturezaOperacao;
import application.dev.enums.EResponsavelIss;
import application.dev.interfaces.ICrudService;
import application.dev.interfaces.IMensageiroSpring;
import application.dev.model.ItemDeServico;
import application.dev.model.Peca;
import application.dev.model.Servico;
import application.dev.repository.ItemDeServicoRepository;
import application.dev.repository.OrdemDeServicoRepository;
import application.dev.repository.PecaRepository;
import application.dev.repository.ServicoRepository;
import application.dev.util.Dinheiro;
import application.dev.util.Porcentagem;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;

import java.util.HashMap;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class ItemDeServicoService implements ICrudService<ItemDeServico, ItemDeServicoRepository> {

    private final ItemDeServicoRepository repository;
    private final ServicoRepository servicoRepository;
    private final OrdemDeServicoRepository ordemDeServicoRepository;

    @Override
    public ItemDeServico montarEntidade(Map<String, Object> request) {

        ItemDeServico entidade =
                request.containsKey("id")
                        ? repository.findById((long) request.get("id"))
                        : new ItemDeServico();

        request.forEach((chave, valor) -> {
            if (valor != null) {
                switch (chave) {
                    case "quantidade" -> entidade.setQuantidade(Integer.parseInt(valor.toString()));
                    case "servico" -> entidade.setServico(servicoRepository.getReferenceById(Long.parseLong(valor.toString())));
                    case "os" -> entidade.setOrdemDeServico(ordemDeServicoRepository.getReferenceById(Long.parseLong(valor.toString())));
                }
            }
        });

        return entidade;
    }

    @Override
    public ItemDeServicoRepository getRepository() {
        return repository;
    }

    @Override
    public String getEntityName() {
        return "Item de serviço";
    }


}