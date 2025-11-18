package application.dev.controller;

import application.dev.dto.UsuarioDTO;
import application.dev.request.LoginRequest;
import application.dev.service.UsuarioService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.Map;

@RestController
@RequestMapping("/detours/login")
@RequiredArgsConstructor
public class LoginController {

    private final UsuarioService usuarioService;

    @PostMapping("/logar")
    public ResponseEntity<Map<String, Object>> login(@RequestBody LoginRequest request) {
        return usuarioService.m_login(request);
    }

}
