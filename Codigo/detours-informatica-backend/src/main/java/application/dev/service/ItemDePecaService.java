package application.dev.service;

import application.dev.interfaces.ICrudService;
import application.dev.interfaces.IMensageiroSpring;
import application.dev.model.ItemDePeca;
import application.dev.model.Peca;
import application.dev.repository.ItemDePecaRepository;
import application.dev.repository.OrdemDeServicoRepository;
import application.dev.repository.PecaRepository;
import application.dev.util.Dinheiro;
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
public class ItemDePecaService implements ICrudService<ItemDePeca, ItemDePecaRepository> {

    private final ItemDePecaRepository repository;
    private final PecaRepository pecaRepository;
    private final OrdemDeServicoRepository ordemDeServicoRepository;

    @Override
    public ItemDePeca montarEntidade( Map<String, Object> request) {

        ItemDePeca entidade =
                request.containsKey("id")
                        ? repository.findById((long) request.get("id"))
                        : new ItemDePeca();

        request.forEach((chave, valor) -> {
            if (valor != null) {
                switch (chave) {
                    case "peca" -> entidade.setPeca(pecaRepository.getReferenceById(Long.parseLong(valor.toString())));
                    case "os" -> entidade.setOrdemDeServico(ordemDeServicoRepository.getReferenceById(Long.parseLong(valor.toString())));
                    case "valor" -> entidade.setValor(new Dinheiro(valor.toString()));
                    case "quantidade" -> entidade.setQuantidade(Integer.parseInt(valor.toString()));
                }
            }
        });

        return entidade;
    }

    @Override
    public ItemDePecaRepository getRepository() {
        return repository;
    }

    @Override
    public String getEntityName() {
        return "Item de peça";
    }


}