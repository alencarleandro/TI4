package application.dev.service;

import application.dev.config.TokenService;
import application.dev.dto.CadastroDTO;
import application.dev.dto.UsuarioDTO;
import application.dev.enums.ETipoUsuario;
import application.dev.interfaces.IMensageiroSpring;
import application.dev.model.Endereco;
import application.dev.model.Usuario;
import application.dev.repository.EnderecoRepository;
import application.dev.repository.UsuarioRepository;
import application.dev.request.LoginRequest;
import application.dev.request.TrocarEnderecoPrincipalRequest;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestParam;

import java.util.*;

@Service
@RequiredArgsConstructor
public class UsuarioService implements IMensageiroSpring {

    private final UsuarioRepository usuarioRepository;
    private final EnderecoRepository enderecoRepository;
    private final TokenService tokenService;

    // ========================= LISTAR USUÁRIOS =========================
    public ResponseEntity<Map<String, Object>> m_listar() {
        Map<String, Object> response = new HashMap();
        try {
            List<UsuarioDTO> resposta = new ArrayList();
            for (Usuario usuario : usuarioRepository.findAll()) {
                resposta.add(new UsuarioDTO(usuario));
            }
            response.put("success", true);
            response.put("lista", resposta);
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return errorResponse(response, "Erro ao listar: " + e.getMessage(), HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    // ========================= BUSCAR POR ID =========================
    public ResponseEntity<Map<String, Object>> m_getById(long id) {
        Map<String, Object> response = new HashMap();
        try {
            response.put("success", true);
            response.put("usuario", new UsuarioDTO(usuarioRepository.getReferenceById(id)));
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return errorResponse(response, "Erro ao pegar usuario: " + e.getMessage(), HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    // ========================= LOGIN =========================
    public ResponseEntity<Map<String, Object>> m_login(LoginRequest request) {
        Map<String, Object> response = new HashMap();
        try {
            Optional<Usuario> usuarioOpt = usuarioRepository.findByEmailOrCpf(request.email());
            if (usuarioOpt.isPresent() && request.senha().equals(usuarioOpt.get().getSenha())) {
                UsuarioDTO usuarioDTO = new UsuarioDTO(usuarioOpt.get());
                usuarioDTO.setToken(tokenService.generateToken(usuarioOpt.get()));
                response.put("success", true);
                response.put("usuario", usuarioDTO);
                return ResponseEntity.ok(response);
            }
            return errorResponse(response, "Credenciais inválidas.", HttpStatus.UNAUTHORIZED);
        } catch (Exception e) {
            return errorResponse(response, "Erro durante o login: " + e.getMessage(), HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    // ========================= REGISTRO =========================
    public ResponseEntity<Map<String, Object>> m_register(@RequestBody CadastroDTO request) {
        Map<String, Object> response = new HashMap();
        try {
            if (request.getTipoUsuario() == null) {
                return errorResponse(response, "Tipo de usuário é obrigatório.");
            }
            if (request.getSenha() == null || request.getSenha().isEmpty()) {
                return errorResponse(response, "A senha não pode ser nula ou vazia.");
            }
            if (usuarioRepository.existsByEmail(request.getEmail())) {
                return errorResponse(response, "Email já cadastrado.");
            }

            Usuario usuario = new Usuario();
            usuario.setTipoUsuario(ETipoUsuario.valueOf(request.getTipoUsuario().toUpperCase()));
            usuario.setAdmin(request.isAdmin());

            if (usuario.getTipoUsuario() == ETipoUsuario.PESSOA_FISICA) {
                usuario.setNome(request.getNome());
                usuario.setSobrenome(request.getSobrenome());
                usuario.setCpf(request.getCpf());
                usuario.setEmail(request.getEmail());
                usuario.setTelefone(request.getTelefone());
                usuario.setSenha(request.getSenha());
            } else {
                usuario.setRazaoSocial(request.getRazaoSocial());
                usuario.setNomeFantasia(request.getNomeFantasia());
                usuario.setCnpj(request.getCnpj());
                usuario.setEmail(request.getEmailPJ());
                usuario.setTelefone(request.getTelefonePJ());
                usuario.setSenha(request.getSenhaPJ());
            }

            usuarioRepository.save(usuario);

            Endereco endereco = new Endereco();
            endereco.setUsuario(usuario);

            if (usuario.getTipoUsuario() == ETipoUsuario.PESSOA_FISICA) {
                endereco.setCep(request.getCep());
                endereco.setNumero(request.getNumero());
                endereco.setComplemento(request.getComplemento());
                endereco.setBairro(request.getBairro());
                endereco.setCidade(request.getCidade());
                endereco.setEstado(request.getEstado());
                endereco.setRua(request.getRua());
            } else {
                endereco.setCep(request.getCepPJ());
                endereco.setNumero(request.getNumeroPJ());
                endereco.setComplemento(request.getComplementoPJ());
                endereco.setBairro(request.getBairroPJ());
                endereco.setCidade(request.getCidadePJ());
                endereco.setEstado(request.getEstadoPJ());
                endereco.setRua(request.getRuaPJ());
            }

            enderecoRepository.save(endereco);
            usuario.setEnderecoPrincipal(endereco);
            usuarioRepository.save(usuario);

            response.put("success", true);
            response.put("message", "Usuário registrado com sucesso.");
            response.put("userId", usuario.getId());
            return ResponseEntity.ok(response);

        } catch (Exception e) {
            return errorResponse(response, "Erro ao registrar usuário: " + e.getMessage());
        }
    }

    // ========================= TROCAR ENDEREÇO PRINCIPAL =========================
    public ResponseEntity<Map<String, Object>> m_trocarEnderecoPrincipal(@Valid TrocarEnderecoPrincipalRequest request) {
        Map<String, Object> response = new HashMap();
        try {
            Usuario usuario = usuarioRepository.getReferenceById(request.usuarioId());
            usuario.setEnderecoPrincipal(enderecoRepository.getReferenceById(request.enderecoId()));
            usuarioRepository.save(usuario);

            response.put("success", true);
            response.put("usuario", new UsuarioDTO(usuario));
            response.put("message", "Endereço principal atualizado com sucesso.");
            return ResponseEntity.ok(response);

        } catch (Exception e) {
            return errorResponse(response, "Erro ao trocar endereço principal: " + e.getMessage());
        }
    }

    // ========================= CONVERSÃO DTO -> MODEL =========================
    public Usuario m_dtoToDefault(UsuarioDTO usuarioDTO) {
        return Usuario.builder()
                .nome(usuarioDTO.getNome())
                .sobrenome(usuarioDTO.getSobrenome())
                .razaoSocial(usuarioDTO.getRazaoSocial())
                .nomeFantasia(usuarioDTO.getNomeFantasia())
                .senha(usuarioDTO.getSenha())
                .email(usuarioDTO.getEmail())
                .telefone(usuarioDTO.getTelefone())
                .cpf(usuarioDTO.getCpf())
                .cnpj(usuarioDTO.getCnpj())
                .tipoUsuario(ETipoUsuario.valueOf(usuarioDTO.getTipoUsuario()))
                .isAdmin(usuarioDTO.isAdmin())
                .build();
    }

    // ========================= PATCH UPDATE =========================
    public ResponseEntity<Map<String, Object>> m_patchUpdate(Map<String, Object> campos) {
        Map<String, Object> response = new HashMap();
        try {
            if (!campos.containsKey("id")) {
                return errorResponse(response, "ID é obrigatório para atualização", HttpStatus.BAD_REQUEST);
            }
            Long id = Long.valueOf(campos.get("id").toString());
            Optional<Usuario> usuarioOpt = usuarioRepository.findById(id);
            if (usuarioOpt.isEmpty()) {
                return errorResponse(response, "Usuário não encontrado", HttpStatus.NOT_FOUND);
            }
            Usuario usuario = usuarioOpt.get();
            campos.forEach((chave, valor) -> {
                if (valor != null) {
                    switch (chave) {
                        case "nome" -> usuario.setNome(valor.toString());
                        case "sobrenome" -> usuario.setSobrenome(valor.toString());
                        case "razaoSocial" -> usuario.setRazaoSocial(valor.toString());
                        case "nomeFantasia" -> usuario.setNomeFantasia(valor.toString());
                        case "cpf" -> usuario.setCpf(valor.toString());
                        case "cnpj" -> usuario.setCnpj(valor.toString());
                        case "email" -> usuario.setEmail(valor.toString());
                        case "telefone" -> usuario.setTelefone(valor.toString());
                        case "senha" -> usuario.setSenha(valor.toString());
                        case "tipoUsuario" -> usuario.setTipoUsuario(ETipoUsuario.valueOf(valor.toString()));
                        case "isAdmin" -> usuario.setAdmin(Boolean.parseBoolean(valor.toString()));
                    }
                }
            });
            usuarioRepository.save(usuario);
            UsuarioDTO usuarioDTO = new UsuarioDTO(usuario);
            usuarioDTO.setToken(tokenService.generateToken(usuario));
            response.put("success", true);
            response.put("usuario", usuarioDTO);
            response.put("message", "Usuário atualizado parcialmente com sucesso.");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            return errorResponse(response, "Erro ao atualizar usuário: " + e.getMessage(), HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

    // ========================= DELETE =========================
    @DeleteMapping("/deletar")
    public ResponseEntity<Map<String, Object>> m_delete(@RequestParam long id) {
        Map<String, Object> response = new HashMap<>();
        try {
            Optional<Usuario> usuarioOpt = usuarioRepository.findById(id);
            if (usuarioOpt.isEmpty()) {
                return errorResponse(response, "Usuário não encontrado", HttpStatus.NOT_FOUND);
            }
            Usuario usuario = usuarioOpt.get();

            // Remover referência do enderecoPrincipal para evitar conflito de FK
            usuario.setEnderecoPrincipal(null);
            usuarioRepository.save(usuario);

            // Deletar o usuário (os endereços serão removidos automaticamente pelo cascade)
            usuarioRepository.delete(usuario);

            return successResponse(response, "Usuário excluído com sucesso.");
        } catch (Exception e) {
            return errorResponse(response, "Erro ao excluir usuário: " + e.getMessage(), HttpStatus.INTERNAL_SERVER_ERROR);
        }
    }

}