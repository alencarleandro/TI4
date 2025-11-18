package application.dev.controller;

import application.dev.dto.CadastroDTO;
import application.dev.service.UsuarioService;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/detours/cadastro")
@RequiredArgsConstructor
public class CadastroController {

    private final UsuarioService usuarioService;

    /**
     * Endpoint para registrar um novo usuário (PF ou PJ) com endereço completo.
     *
     * O DTO enviado pelo front deve conter todos os campos do formulário de cadastro:
     * - Para PF: nome, sobrenome, cpf, email, telefone, senha, cep, numero, complemento, bairro, cidade, estado, rua
     * - Para PJ: razaoSocial, nomeFantasia, cnpj, emailPJ, telefonePJ, senhaPJ, cepPJ, numeroPJ, complementoPJ, bairroPJ, cidadePJ, estadoPJ, ruaPJ
     */
    @PostMapping("/usuario")
    public ResponseEntity<Map<String, Object>> registrarUsuario(@RequestBody CadastroDTO request) {
        return usuarioService.m_register(request);
    }
}