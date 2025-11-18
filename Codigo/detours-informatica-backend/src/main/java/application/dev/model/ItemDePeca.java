package application.dev.model;

import application.dev.util.Dinheiro;
import application.dev.util.GerenciavelSimples;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

@Data
@Entity
@Builder
@AllArgsConstructor
@NoArgsConstructor
@Table(name = "ItemPeca")
public class ItemDePeca extends GerenciavelSimples {

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "peca_id")
    private Peca peca;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "ordemDeServico_id")
    private OrdemDeServico ordemDeServico;

    @Embedded
    @AttributeOverride(name = "valor", column = @Column(name = "valor"))
    private Dinheiro valor;

    @Column(name = "quantidade")
    private int quantidade;

    @Override
    public boolean valido() {
        return false;
    }
}
