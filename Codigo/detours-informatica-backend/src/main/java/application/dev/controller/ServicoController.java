package application.dev.controller;

import application.dev.service.ServicoService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/detours/servico")
@RequiredArgsConstructor
public class ServicoController {

    private final ServicoService servicoService;

    @PostMapping
    public ResponseEntity<Map<String, Object>> create(@RequestBody Map<String, Object> request) {
        return servicoService.m_create(request);
    }

    @GetMapping
    public ResponseEntity<Map<String, Object>> findAll() {
        return servicoService.m_listar();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Map<String, Object>> findById(@PathVariable long id) {
        return servicoService.m_get(id);
    }

    @PatchMapping("/{id}")
    public ResponseEntity<Map<String, Object>> update(@PathVariable long id, @RequestBody Map<String, Object> request) {
        request.put("id", id); // garante que o ID está no request
        return servicoService.m_update(request);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, Object>> delete(@PathVariable long id) {
        return servicoService.m_delete(id);
    }
}