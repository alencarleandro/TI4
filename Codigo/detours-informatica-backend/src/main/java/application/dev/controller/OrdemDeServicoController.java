package application.dev.controller;

import application.dev.service.OrdemDeServicoService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/detours/ordemDeServico")
@RequiredArgsConstructor
public class OrdemDeServicoController {

    private final OrdemDeServicoService service;

    @PostMapping("/create")
    public ResponseEntity<Map<String, Object>> m_create(@RequestBody Map<String, Object> request) {
        return service.m_create(request);
    }

    @PostMapping("/solicitarOrcamento")
    public ResponseEntity<Map<String, Object>> solicitarOrcamento(@RequestBody Map<String, Object> request) {
        return service.solicitarOrcamento(request);
    }

    @PatchMapping("/aprovar/{id}")
    public ResponseEntity<Map<String, Object>> aprovarOrcamento(@PathVariable long id, @RequestBody Map<String, Object> request) {
        return service.aprovarOrcamento(id, request);
    }

    @PatchMapping("/recusar/{id}")
    public ResponseEntity<Map<String, Object>> recusarOrcamento(@PathVariable long id, @RequestBody Map<String, Object> request) {
        return service.recusarOrcamento(id, request);
    }

    @PatchMapping("/aceitar/{id}")
    public ResponseEntity<Map<String, Object>> aceitarOrcamento(@PathVariable long id) {
        return service.aceitarOrcamento(id);
    }

    @PatchMapping("/status/{id}")
    public ResponseEntity<Map<String, Object>> atualizarStatus(@PathVariable long id, @RequestBody Map<String, Object> request) {
        request.put("id", id);
        return service.m_update(request);
    }

    @GetMapping("/orcamentosPendentes")
    public ResponseEntity<Map<String, Object>> listarOrcamentosPendentes() {
        return service.listarPorStatus(true, false);
    }

    @GetMapping("/admin/os")
    public ResponseEntity<Map<String, Object>> listarTodasOS() {
        return service.m_listar();
    }

    @GetMapping("/usuario/os/{usuarioId}")
    public ResponseEntity<Map<String, Object>> listarOSUsuario(@PathVariable long usuarioId) {
        return service.listarPorUsuario(usuarioId);
    }

    @GetMapping("/getAll")
    public ResponseEntity<Map<String, Object>> m_listar() {
        return service.m_listar();
    }

    @GetMapping("/get/{id}")
    public ResponseEntity<Map<String, Object>> m_get(@PathVariable long id) {
        return service.m_get(id);
    }

    @PatchMapping("/admin/atualizarStatus")
    public ResponseEntity<Map<String, Object>> atualizarStatusAdmin(@RequestBody Map<String, Object> request) {
        try {
            Object idObj = request.get("id");

            if (idObj instanceof String) {
                request.put("id", Long.valueOf((String) idObj));
            } else if (idObj instanceof Integer) {
                request.put("id", ((Integer) idObj).longValue());
            } else if (!(idObj instanceof Long)) {
                return ResponseEntity.badRequest().body(Map.of(
                        "success", false,
                        "message", "ID inválido"
                ));
            }

            return service.atualizarStatusAdmin(request);

        } catch (Exception e) {
            return ResponseEntity.status(500).body(Map.of(
                    "success", false,
                    "message", "Erro interno: " + e.getMessage()
            ));
        }
    }



    @DeleteMapping("/delete")
    public ResponseEntity<Map<String, Object>> m_delete(@RequestParam long id) {
        return service.m_delete(id);
    }

    @GetMapping("/getAll/servicos/{id}")
    public ResponseEntity<Map<String, Object>> m_listar_servicos(@PathVariable long id) {
        return service.m_listar_servicos(id);
    }

    @GetMapping("/getAll/pecas/{id}")
    public ResponseEntity<Map<String, Object>> m_listar_pecas(@PathVariable long id) {
        return service.m_listar_pecas(id);
    }

    @PatchMapping("/cancelar/{id}")
    public ResponseEntity<Map<String, Object>> cancelarOrcamento(@PathVariable long id, @RequestBody Map<String, Object> request) {
        return service.cancelarOrcamento(id, request);
    }

    @PatchMapping("/pagamento/finalizar/{id}")
    public ResponseEntity<Map<String, Object>> finalizarPagamento(@PathVariable long id) {
        return service.finalizarPagamento(id);
    }
}