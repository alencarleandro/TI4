package application.dev.repository;

import application.dev.model.Servico;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface ServicoRepository extends JpaRepository<Servico, Long> {
// Não precisa criar findById, JpaRepository já fornece:
// Optional<Servico> findById(Long id);
}