package application.dev.controller;

import application.dev.dto.RecuperarSenhaDTO;
import application.dev.service.RecuperarSenhaService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/detours/recuperar-senha")
@RequiredArgsConstructor
public class RecuperarSenhaController {

    private final RecuperarSenhaService recuperarSenhaService;

    @PostMapping("/solicitar")
    public ResponseEntity<?> solicitarRecuperacao(@RequestParam String email) {
        return recuperarSenhaService.solicitarRecuperacao(email);
    }

    @GetMapping("/validar/{token}")
    public ResponseEntity<?> validarToken(@PathVariable String token) {
        return recuperarSenhaService.validarToken(token);
    }

    @PutMapping("/atualizar-senha")
    public ResponseEntity<?> atualizarSenha(@RequestBody RecuperarSenhaDTO request) {
        return recuperarSenhaService.atualizarSenha(request);
    }
}
