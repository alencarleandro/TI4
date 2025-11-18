package application.dev.model;

import application.dev.util.GerenciavelSimples;
import com.fasterxml.jackson.annotation.JsonIgnore;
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
@Table(name = "ItemServico")
public class ItemDeServico extends GerenciavelSimples {

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "servico_id")
    private Servico servico;

    @JsonIgnore
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "ordemDeServico_id")
    private OrdemDeServico ordemDeServico;

    @Column(name = "quantidade")
    private int quantidade;

    @Override
    public boolean valido() {
        return false;
    }
}