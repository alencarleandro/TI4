package application.dev.controller;

import application.dev.service.ItemDeServicoService;
import application.dev.service.ServicoService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/detours/itemDeServico")
@RequiredArgsConstructor
public class ItemDeServicoController {

    private final ItemDeServicoService service;

    @PostMapping("/create")
    public ResponseEntity<Map<String, Object>> m_create(@RequestBody Map<String, Object> request) {
        return service.m_create(request);
    }

    @GetMapping("/getAll")
    public ResponseEntity<Map<String, Object>> m_listar() {
        return service.m_listar();
    }

    @GetMapping("/get/{id}")
    public ResponseEntity<Map<String, Object>> m_get(@PathVariable long id) {
        return service.m_get(id);
    }

    @PatchMapping("/update")
    public ResponseEntity<Map<String, Object>> m_update(Map<String, Object> request) {
        return service.m_update(request);
    }

    @DeleteMapping("/delete")
    public ResponseEntity<Map<String, Object>> m_delete(@RequestParam long id) {
        return service.m_delete(id);
    }

}
