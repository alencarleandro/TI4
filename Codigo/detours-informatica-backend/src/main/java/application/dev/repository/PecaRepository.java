package application.dev.repository;

import application.dev.model.Peca;
import application.dev.model.Usuario;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.Optional;

@Repository
public interface PecaRepository extends JpaRepository<Peca, Long>{
    Peca findById(long id);
}
