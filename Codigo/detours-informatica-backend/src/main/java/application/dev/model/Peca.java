package application.dev.model;

import application.dev.enums.ETier;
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
@Table(name = "Peca")
public class Peca extends GerenciavelSimples {

    @Column(name = "categoria")
    private String categoria;
    @Enumerated(EnumType.STRING)
    @Column(name = "tier")
    private ETier tier;
    @Column(name = "marca")
    private String marca;
    @Column(name = "modelo")
    private String modelo;
    @Column(name = "ano")
    private int ano;
    @Column(name = "descricao")
    private String descricao;
    @Column(name = "observacoes")
    private String observacoes;

    @Override
    public boolean valido() {
        return false;
    }
}
