package application.dev.model;


import application.dev.enums.TipoPreco;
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
@Table(name = "Servico")
public class Servico extends GerenciavelSimples {

    @Column(name = "nome", nullable = false)
    private String nome;

    // Preço fixo (pode ser nulo para serviços sob orçamento)
    @Embedded
    @AttributeOverride(name = "valor", column = @Column(name = "valorServico", nullable = true))
    private Dinheiro valorServico;

    // Faixa de preço mínima
    @Embedded
    @AttributeOverride(name = "valor", column = @Column(name = "valorMinimo", nullable = true))
    private Dinheiro valorMinimo;

    // Faixa de preço máxima
    @Embedded
    @AttributeOverride(name = "valor", column = @Column(name = "valorMaximo", nullable = true))
    private Dinheiro valorMaximo;

    // Tipo de precificação
    @Enumerated(EnumType.STRING)
    @Column(name = "tipoPreco", nullable = false)
    private TipoPreco tipoPreco; // FIXO, FAIXA, SOB_ORCAMENTO

    @Lob
    @Column(name = "descricao")
    private String descricao;

    @Column(name = "observacao")
    private String observacao;

    @Column(name = "imagemUrl")
    private String imagemUrl; // URL ou caminho da imagem

    // Opções específicas do serviço (ex.: montagem de PC)
    @Lob
    @Column(name = "opcoesServico")
    private String opcoesServico; // JSON ou texto com opções

    @Override
    public boolean valido() {
        // Nome é obrigatório
        if (nome == null || nome.isBlank()) {
            return false;
        }

        // Se tipoPreco for FIXO, exige valorServico
        if (tipoPreco == TipoPreco.FIXO && valorServico == null) {
            return false;
        }

        // Se tipoPreco for FAIXA, exige valorMinimo e valorMaximo
        if (tipoPreco == TipoPreco.FAIXA && (valorMinimo == null || valorMaximo == null)) {
            return false;
        }

        // Se tipoPreco for SOB_ORCAMENTO, não exige preço
        return true;
    }
}