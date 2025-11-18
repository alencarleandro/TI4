package application.dev.repository;

import application.dev.model.Endereco;
import application.dev.model.Peca;
import jakarta.transaction.Transactional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface EnderecoRepository extends JpaRepository<Endereco, Long> {

    Endereco findById(long id);

    @Query("SELECT e FROM Endereco e WHERE e.usuario.id = :usuarioId")
    List<Endereco> findByUsuarioId(@Param("usuarioId") Long usuarioId);

    @Modifying
    @Transactional
    @Query("DELETE FROM Endereco e WHERE e.usuario IS NULL")
    void deleteAllWithUsuarioNull();

}
