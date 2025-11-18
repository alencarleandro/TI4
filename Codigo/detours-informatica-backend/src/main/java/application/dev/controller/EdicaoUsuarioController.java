package application.dev.controller;

import application.dev.dto.EnderecoDTO;
import application.dev.model.Usuario;
import application.dev.model.Endereco;
import application.dev.service.EnderecoService;
import application.dev.service.UsuarioService;
import application.dev.repository.UsuarioRepository;
import application.dev.request.TrocarEnderecoPrincipalRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/detours/edicao")
@RequiredArgsConstructor
public class EdicaoUsuarioController {

    private final UsuarioService usuarioService;
    private final EnderecoService enderecoService;
    private final UsuarioRepository usuarioRepository;

    // ================= Usuário =================

    @GetMapping("/usuario/listar")
    public ResponseEntity<Map<String, Object>> listar() {
        return usuarioService.m_listar();
    }

    @GetMapping("/usuario/get/{id}")
    public ResponseEntity<Map<String, Object>> getUsuarioById(@PathVariable long id) {
        return usuarioService.m_getById(id);
    }

    @PatchMapping("/usuario/editar")
    public ResponseEntity<?> patchUsuario(@RequestBody Map<String, Object> campos) {
        return usuarioService.m_patchUpdate(campos);
    }

    @DeleteMapping("/usuario/deletar")
    public ResponseEntity<Map<String, Object>> deletar(@RequestParam long id) {
        return usuarioService.m_delete(id);
    }

    @PatchMapping("/usuario/trocarEnderecoPrincipal")
    public ResponseEntity<Map<String, Object>> trocarEndPrincipal(@Valid @RequestBody TrocarEnderecoPrincipalRequest request) {
        return usuarioService.m_trocarEnderecoPrincipal(request);
    }

    // ================= Endereço =================

    @PostMapping("/endereco/salvar")
    public ResponseEntity<Map<String, Object>> create(@Valid @RequestBody EnderecoDTO request) {
        return enderecoService.m_create(request);
    }

    @PatchMapping("/endereco/atualizar")
    public ResponseEntity<Map<String, Object>> update(@Valid @RequestBody Map<String, Object> campos) {
        return enderecoService.m_update(campos);
    }

    @DeleteMapping("/endereco/deletar")
    public ResponseEntity<Map<String, Object>> delete(@RequestParam String id) {
        return enderecoService.m_delete(id);
    }

    /**
     * Busca o endereço principal de um usuário (ID do usuário)
     */
    @GetMapping("/endereco/get/{id}")
    public ResponseEntity<EnderecoDTO> getEndereco(@PathVariable long id) {
        Usuario usuario = usuarioRepository.findById(id).orElse(null);
        if (usuario == null) {
            return ResponseEntity.notFound().build();
        }

        Endereco enderecoPrincipal = usuario.getEnderecoPrincipal();
        if (enderecoPrincipal == null) {
            return ResponseEntity.ok(new EnderecoDTO());
        }

        return ResponseEntity.ok(new EnderecoDTO(enderecoPrincipal));
    }

    /**
     * Busca um endereço pelo ID do endereço
     */
    @GetMapping("/endereco/getById/{id}")
    public ResponseEntity<Map<String, Object>> getEnderecoById(@PathVariable Long id) {
        return enderecoService.m_findById(id);
    }

    /**
     * Lista todos os endereços de um usuário
     */
    @GetMapping("/endereco/getAll/{id}")
    public ResponseEntity<Map<String, Object>> getAllEnderecos(@PathVariable Long id) {
        return enderecoService.m_findByUsuarioId(id);
    }
}