package application.dev.service;

import application.dev.enums.ENaturezaOperacao;
import application.dev.enums.EResponsavelIss;
import application.dev.enums.ETier;
import application.dev.interfaces.ICrudService;
import application.dev.interfaces.IMensageiroSpring;
import application.dev.model.ItemDeServico;
import application.dev.model.Peca;
import application.dev.model.Servico;
import application.dev.repository.ItemDeServicoRepository;
import application.dev.repository.PecaRepository;
import application.dev.repository.ServicoRepository;
import application.dev.util.Dinheiro;
import application.dev.util.Porcentagem;
import lombok.RequiredArgsConstructor;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;

import java.util.HashMap;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class PecaService implements ICrudService<Peca, PecaRepository> {

    private final PecaRepository repository;

    @Override
    public Peca montarEntidade(Map<String, Object> request) {

        Peca entidade =
                request.containsKey("id")
                        ? repository.findById((long) request.get("id"))
                        : new Peca();

        request.forEach((chave, valor) -> {
            if (valor != null) {
                switch (chave) {
                    case "categoria" -> entidade.setCategoria(valor.toString());
                    case "tier" -> entidade.setTier(ETier.valueOf(valor.toString()));
                    case "marca" -> entidade.setMarca(valor.toString());
                    case "modelo" -> entidade.setModelo(valor.toString());
                    case "ano" -> entidade.setAno(Integer.parseInt(valor.toString()));
                    case "descricao" -> entidade.setDescricao(valor.toString());
                    case "observacoes" -> entidade.setObservacoes(valor.toString());
                }
            }
        });

        return entidade;
    }

    @Override
    public PecaRepository getRepository() {
        return repository;
    }

    @Override
    public String getEntityName() {
        return "Peça";
    }
}
