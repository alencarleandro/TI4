package application.dev.repository;

import application.dev.model.ItemDePeca;
import application.dev.model.Peca;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ItemDePecaRepository extends JpaRepository<ItemDePeca, Long> {
    ItemDePeca findById(long id);

    List<ItemDePeca> findAllByOrdemDeServicoId(Long ordemDeServicoId);

}
