package application.dev.model;

import application.dev.enums.StatusOrdem;
import application.dev.util.Dinheiro;
import application.dev.util.GerenciavelSimples;
import com.fasterxml.jackson.annotation.JsonIgnore;
import com.fasterxml.jackson.annotation.JsonProperty; // <-- 1. ADICIONE ESTE IMPORT
import jakarta.persistence.*;
import lombok.Data;
import java.time.LocalDate;
import java.util.ArrayList;
import java.util.List;

@Data
@Entity
@Table(name = "ordem_de_servico")
public class OrdemDeServico extends GerenciavelSimples {

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "usuario_id")
    private Usuario usuario;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "endereco_id")
    private Endereco endereco;

    @OneToMany(mappedBy = "ordemDeServico", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.EAGER)
    private List<ItemDeServico> itensDeServico = new ArrayList<>();

    @OneToMany(mappedBy = "ordemDeServico", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.EAGER)
    private List<ItemDePeca> itensDePeca = new ArrayList<>();

    @Column(name = "descricao", columnDefinition = "TEXT")
    private String descricao;

    @JsonProperty("isOrcamento") // <-- 2. ADICIONE ESTA ANOTAÇÃO
    @Column(name = "is_orcamento")
    private boolean isOrcamento;

    @JsonProperty("isAprovado") // Adicionando por consistência
    @Column(name = "is_aprovado")
    private boolean isAprovado;

    @JsonProperty("isFinalizada") // Adicionando por consistência
    @Column(name = "is_finalizada")
    private boolean isFinalizada;

    @Column(name = "data_criacao")
    private LocalDate dataCriacao = LocalDate.now();

    @Column(name = "data_prevista_entrega")
    private LocalDate dataPrevistaEntrega;

    @Enumerated(EnumType.STRING)
    @Column(name = "status")
    private StatusOrdem status;

    @Embedded
    private Dinheiro valorOrcamento;

    @Column(name = "observacoes_admin", columnDefinition = "TEXT")
    private String observacoesAdmin;

    @Override
    public boolean valido() {
        return false;
    }
}