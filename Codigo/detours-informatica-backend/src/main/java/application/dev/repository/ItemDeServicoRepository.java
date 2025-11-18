package application.dev.repository;

import application.dev.model.Endereco;
import application.dev.model.ItemDePeca;
import application.dev.model.ItemDeServico;
import application.dev.model.Peca;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ItemDeServicoRepository extends JpaRepository<ItemDeServico, Long> {
    ItemDeServico findById(long id);

    List<ItemDeServico> findAllByOrdemDeServicoId(Long ordemDeServicoId);

}
