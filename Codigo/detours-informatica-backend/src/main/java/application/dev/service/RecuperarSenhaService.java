package application.dev.service;

import application.dev.dto.RecuperarSenhaDTO;
import application.dev.model.RecuperacaoSenhaToken;
import application.dev.model.Usuario;
import application.dev.repository.RecuperacaoSenhaTokenRepository;
import application.dev.repository.UsuarioRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value; // 1. IMPORT NECESSÁRIO
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.Map;
import java.util.Optional;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class RecuperarSenhaService {

    private final UsuarioRepository usuarioRepository;
    private final RecuperacaoSenhaTokenRepository tokenRepository;
    private final EmailService emailService;

    // 2. LÊ A PROPRIEDADE DO ARQUIVO application.properties
    @Value("${app.frontend.url}")
    private String frontendUrl;

    private static final long EXPIRACAO_HORAS = 1;

    public ResponseEntity<?> solicitarRecuperacao(String email) {
        Optional<Usuario> usuarioOpt = usuarioRepository.findByEmail(email);

        if (usuarioOpt.isEmpty()) {
            return ResponseEntity.ok(Map.of("message", "Se o e-mail existir em nossa base, um link de recuperação será enviado."));
        }

        String token = UUID.randomUUID().toString();

        RecuperacaoSenhaToken tokenEntity = new RecuperacaoSenhaToken();
        tokenEntity.setEmail(email);
        tokenEntity.setToken(token);
        tokenEntity.setExpiracao(LocalDateTime.now().plusHours(EXPIRACAO_HORAS));

        tokenRepository.save(tokenEntity);

        String link = frontendUrl + "/pages/redefinirSenha.html?token=" + token;

        String corpoEmail = "Olá,\n\n"
                + "Você solicitou a redefinição de sua senha. Clique no link abaixo para criar uma nova senha:\n"
                + link + "\n\n"
                + "Se você não fez esta solicitação, por favor, ignore este e-mail.\n\n"
                + "Atenciosamente,\n"
                + "Equipe Detours";

        emailService.enviarEmailTexto(email, "Recuperação de Senha", corpoEmail);

        return ResponseEntity.ok(Map.of("message", "Link de recuperação enviado para o seu e-mail."));
    }

    public ResponseEntity<?> validarToken(String token) {
        Optional<RecuperacaoSenhaToken> tokenOpt = tokenRepository.findByToken(token);
        if (tokenOpt.isEmpty() || tokenOpt.get().isExpirado()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Token inválido ou expirado"));
        }
        return ResponseEntity.ok(Map.of("message", "Token válido"));
    }

    public ResponseEntity<?> atualizarSenha(RecuperarSenhaDTO request) {
        Optional<RecuperacaoSenhaToken> tokenOpt = tokenRepository.findByToken(request.getToken());
        if (tokenOpt.isEmpty() || tokenOpt.get().isExpirado()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Token inválido ou expirado"));
        }

        String email = tokenOpt.get().getEmail();
        Usuario usuario = usuarioRepository.findByEmail(email)
                .orElseThrow(() -> new RuntimeException("Erro: Usuário associado ao token não foi encontrado."));

        usuario.setSenha(request.getNovaSenha());
        usuarioRepository.save(usuario);

        tokenRepository.delete(tokenOpt.get());

        return ResponseEntity.ok(Map.of("message", "Senha atualizada com sucesso"));
    }
}