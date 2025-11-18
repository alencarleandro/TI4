package application.dev.model;

import application.dev.enums.ETipoUsuario;
import application.dev.util.GerenciavelSimples;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;
import org.springframework.security.core.GrantedAuthority;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetails;

import java.time.LocalDate; // <-- IMPORT NECESSÁRIO
import java.util.Collection;
import java.util.List;

@Data
@Entity
@Builder
@AllArgsConstructor
@NoArgsConstructor
@Table(name = "cliente")
public class Usuario extends GerenciavelSimples implements UserDetails {

    @Column(name = "nome")
    private String nome;

    @Column(name = "sobrenome")
    private String sobrenome;

    @Column(name = "razaoSocial")
    private String razaoSocial;

    @Column(name = "nomeFantasia")
    private String nomeFantasia;

    @Column(name = "email")
    private String email;

    @Column(name = "senha")
    private String senha;

    @Column(name = "telefone")
    private String telefone;

    @Column(name = "cpf")
    private String cpf;

    @Column(name = "cnpj")
    private String cnpj;

    @Column(name = "isAdmin")
    private boolean isAdmin;

    // ================================================================
    // CAMPO FALTANTE ADICIONADO AQUI
    // ================================================================
    @Column(name = "data_criacao")
    private LocalDate dataCriacao;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "enderecoPrincipal_id")
    private Endereco enderecoPrincipal;

    @Enumerated(EnumType.STRING)
    @Column(name = "tipoUsuario", nullable = false)
    private ETipoUsuario tipoUsuario;

    @OneToMany(mappedBy = "usuario", cascade = CascadeType.ALL, orphanRemoval = true, fetch = FetchType.EAGER)
    private List<Endereco> enderecos;

    @OneToMany(mappedBy = "usuario", fetch = FetchType.LAZY)
    @JsonIgnore
    private List<OrdemDeServico> ordensDeServico;

    // Adiciona a data de criação automaticamente antes de salvar um novo usuário
    @PrePersist
    public void prePersist() {
        this.dataCriacao = LocalDate.now();
    }

    @Override
    public boolean valido() {
        return false;
    }

    // ================================================================
    // MÉTODOS UserDetails (Sem alteração)
    // ================================================================

    @Override
    public Collection<? extends GrantedAuthority> getAuthorities() {
        if (this.isAdmin) {
            return List.of(new SimpleGrantedAuthority("ROLE_ADMIN"), new SimpleGrantedAuthority("ROLE_USER"));
        } else {
            return List.of(new SimpleGrantedAuthority("ROLE_USER"));
        }
    }

    @Override
    public String getPassword() {
        return this.senha;
    }

    @Override
    public String getUsername() {
        return this.email;
    }

    @Override
    public boolean isAccountNonExpired() {
        return true;
    }

    @Override
    public boolean isAccountNonLocked() {
        return true;
    }

    @Override
    public boolean isCredentialsNonExpired() {
        return true;
    }

    @Override
    public boolean isEnabled() {
        return this.getIsAtivo(); // Assume que getIsAtivo() vem de GerenciavelSimples
    }
}