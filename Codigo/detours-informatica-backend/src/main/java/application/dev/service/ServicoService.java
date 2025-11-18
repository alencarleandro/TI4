package application.dev.service;

import application.dev.interfaces.ICrudService;
import application.dev.model.Servico;
import application.dev.enums.TipoPreco;
import application.dev.repository.ServicoRepository;
import application.dev.util.Dinheiro;
import lombok.RequiredArgsConstructor;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;

import java.math.BigDecimal;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class ServicoService implements ICrudService<Servico, ServicoRepository> {

    private final ServicoRepository repository;

    @Override
    public Servico montarEntidade(Map<String, Object> request) {
        Servico entidade;

        // Se veio ID, busca no banco para atualizar
        if (request.containsKey("id")) {
            Long id = Long.parseLong(request.get("id").toString());
            entidade = repository.findById(id)
                    .orElseThrow(() -> new IllegalArgumentException("Serviço com ID " + id + " não encontrado"));
        } else {
            entidade = new Servico();
        }

        // Preenche os campos
        request.forEach((chave, valor) -> {
            if (valor != null) {
                switch (chave) {
                    case "nome" -> entidade.setNome(valor.toString());
                    case "valorServico" -> entidade.setValorServico(converterParaDinheiro(valor));
                    case "valorMinimo" -> entidade.setValorMinimo(converterParaDinheiro(valor));
                    case "valorMaximo" -> entidade.setValorMaximo(converterParaDinheiro(valor));
                    case "tipoPreco" -> entidade.setTipoPreco(TipoPreco.valueOf(valor.toString()));
                    case "descricao" -> entidade.setDescricao(valor.toString());
                    case "observacao" -> entidade.setObservacao(valor.toString());
                    case "imagemUrl" -> entidade.setImagemUrl(valor.toString());
                    case "opcoesServico" -> entidade.setOpcoesServico(valor.toString());
                }
            }
        });

        // Validação antes de retornar
        if (!entidade.valido()) {
            throw new IllegalArgumentException("Serviço inválido: nome é obrigatório.");
        }

        return entidade;
    }

    private Dinheiro converterParaDinheiro(Object valor) {
        if (valor == null) return null;
        if (valor instanceof Dinheiro dinheiro) {
            return dinheiro;
        } else if (valor instanceof BigDecimal bigDecimal) {
            return new Dinheiro(bigDecimal.toString());
        } else if (valor instanceof Number numero) {
            return new Dinheiro(numero.toString());
        } else {
            return new Dinheiro(valor.toString());
        }
    }

    @Override
    public ServicoRepository getRepository() {
        return repository;
    }

    @Override
    public String getEntityName() {
        return "Serviço";
    }

    // ==============================
    // Métodos REST-friendly
    // ==============================

    public ResponseEntity<Map<String, Object>> create(Map<String, Object> request) {
        return m_create(request);
    }

    public ResponseEntity<Map<String, Object>> findAll() {
        return m_listar();
    }

    public ResponseEntity<Map<String, Object>> findById(long id) {
        return m_get(id);
    }

    public ResponseEntity<Map<String, Object>> update(long id, Map<String, Object> request) {
        request.put("id", id); // garante que o ID está presente
        return m_update(request);
    }

    /**
     * Exclusão segura sem retornar a entidade para evitar erro de serialização.
     */
    @Override
    public ResponseEntity<Map<String, Object>> m_delete(long id) {
        try {
            Servico entidade = repository.findById(id)
                    .orElseThrow(() -> new IllegalArgumentException("Serviço com ID " + id + " não encontrado"));

            repository.delete(entidade);

            return ResponseEntity.ok(Map.of(
                    "success", true,
                    "message", "Serviço excluído com sucesso"
            ));
        } catch (DataIntegrityViolationException e) {
            return ResponseEntity.status(HttpStatus.CONFLICT).body(Map.of(
                    "success", false,
                    "message", "Não é possível excluir: serviço vinculado a ordens de serviço ou itens."
            ));
        } catch (IllegalArgumentException e) {
            return ResponseEntity.status(HttpStatus.NOT_FOUND).body(Map.of(
                    "success", false,
                    "message", e.getMessage()
            ));
        } catch (Exception e) {
            return ResponseEntity.status(HttpStatus.INTERNAL_SERVER_ERROR).body(Map.of(
                    "success", false,
                    "message", "Erro ao excluir serviço: " + e.getMessage()
            ));
        }
    }
}