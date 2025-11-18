package application.dev.interfaces;

import application.dev.model.Peca;
import org.springframework.core.ResolvableType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;

import java.util.HashMap;
import java.util.Map;

public interface ICrudService<E, R extends JpaRepository<E, Long>> extends IMensageiroSpring{

    E montarEntidade(Map<String, Object> request);
    R getRepository();
    String getEntityName();

    default ResponseEntity<Map<String, Object>> m_create(@RequestBody Map<String, Object> request) {
        Map<String, Object> response = new HashMap<>();

        try {
            E entidade = montarEntidade(request);
            getRepository().save(entidade);

            response.put("success", true);
            response.put("entidade", entidade);
            response.put("message", getEntityName() + " registrada com sucesso.");

            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return errorResponse(response, "Erro ao registrar "+getEntityName()+": " + e.getMessage());
        }
    }

    default ResponseEntity<Map<String, Object>> m_listar() {
        Map<String, Object> response = new HashMap<>();

        try {
            response.put("success", true);
            response.put("lista", getRepository().findAll());
            response.put("message", getEntityName() + ": lista entrege com sucesso.");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return errorResponse(response, "Erro ao listar: " + e.getMessage(), HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    default ResponseEntity<Map<String, Object>> m_get(long id) {
        Map<String, Object> response = new HashMap<>();
        try {
            response.put("success", true);
            response.put("entidade", getRepository().findById(id));
            response.put("message", getEntityName() + " entrege com sucesso.");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return errorResponse(response, "Erro ao pegar "+getEntityName()+": " + e.getMessage(), HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    default ResponseEntity<Map<String, Object>> m_update(Map<String, Object> request) {
        Map<String, Object> response = new HashMap<>();

        try {
            if (!request.containsKey("id"))
                return errorResponse(response, "ID é obrigatório para atualização", HttpStatus.BAD_REQUEST);

            long id = (long) request.get("id");

            E entidade = montarEntidade(request);
            getRepository().save(entidade);

            response.put("success", true);
            response.put("entidade", entidade);
            response.put("message", "Peca atualizada com sucesso.");

            return ResponseEntity.ok(response);

        } catch (Exception e) {
            return errorResponse(response, "Erro ao atualizar "+getEntityName()+": " + e.getMessage(), HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    default ResponseEntity<Map<String, Object>> m_delete(@RequestParam long id) {
        Map<String, Object> response = new HashMap<>();

        try {

            response.put("success", true);
            response.put("entidade", getRepository().getReferenceById(id));
            response.put("message", getEntityName()+" removida com sucesso.");

            getRepository().deleteById(id);

            return ResponseEntity.ok(response);

        } catch (Exception e) {
            return errorResponse(response, "Erro ao excluir "+getEntityName()+": " + e.getMessage(), HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }


}
