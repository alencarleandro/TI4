package application.dev.repository;

import application.dev.model.Servico;
import application.dev.model.Usuario;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.time.LocalDate;
import java.util.Optional;

@Repository
public interface UsuarioRepository extends JpaRepository<Usuario, Long> {

    Optional<Usuario> findById(Long id);
    Optional<Usuario> findByEmail(String email);
    boolean existsByEmail(String email);
    boolean existsByCpf(String cpf);

    // ===================================================================
    // CORREÇÃO DO ERRO DE INICIALIZAÇÃO
    // ===================================================================
    @Query("SELECT u FROM Usuario u WHERE u.email = :emailOrCpf OR u.cpf = :emailOrCpf")
    Optional<Usuario> findByEmailOrCpf(@Param("emailOrCpf") String emailOrCpf);

    // ===================================================================
    // MÉTODO DO DASHBOARD (Este já estava correto)
    // ===================================================================

    /**
     * KPI 4: Conta quantos novos clientes (não-admin) se cadastraram desde uma data específica.
     */
    @Query("SELECT COUNT(u) FROM Usuario u WHERE u.isAdmin = false AND u.dataCriacao >= :startDate")
    long countNovosClientesDesde(@Param("startDate") LocalDate startDate);
}