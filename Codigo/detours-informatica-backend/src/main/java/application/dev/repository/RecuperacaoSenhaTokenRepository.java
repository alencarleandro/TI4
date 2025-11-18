package application.dev.repository;

import application.dev.model.RecuperacaoSenhaToken;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface RecuperacaoSenhaTokenRepository extends JpaRepository<RecuperacaoSenhaToken, Long> {
    Optional<RecuperacaoSenhaToken> findByToken(String token);
}
