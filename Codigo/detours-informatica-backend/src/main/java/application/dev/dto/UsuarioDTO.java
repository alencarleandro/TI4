package application.dev.dto;

import application.dev.model.Usuario;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.util.List;
import java.util.stream.Collectors;

@Data
@AllArgsConstructor
@NoArgsConstructor
@Builder
public class UsuarioDTO {

    private Long id;
    private String nome;
    private String sobrenome; // PF
    private String razaoSocial; // PJ
    private String nomeFantasia; // PJ
    private String senha;
    private String email;
    private String telefone;
    private String cpf;
    private String cnpj;
    private String tipoUsuario;
    private boolean isAdmin;
    private String token;

    private List<EnderecoDTO> enderecos;

    public UsuarioDTO(Usuario usuario) {
        this.id = usuario.getId();
        this.nome = usuario.getNome();
        this.sobrenome = usuario.getSobrenome();
        this.razaoSocial = usuario.getRazaoSocial();
        this.nomeFantasia = usuario.getNomeFantasia();
        this.senha = usuario.getSenha();
        this.cpf = formatarCPF(usuario.getCpf());
        this.cnpj = formatarCNPJ(usuario.getCnpj());
        this.email = usuario.getEmail();
        this.telefone = formatarTelefone(usuario.getTelefone());
        this.tipoUsuario = usuario.getTipoUsuario() != null ? usuario.getTipoUsuario().name() : null;
        this.isAdmin = usuario.isAdmin();

        if (usuario.getEnderecos() != null) {
            this.enderecos = usuario.getEnderecos()
                    .stream()
                    .map(EnderecoDTO::new)
                    .collect(Collectors.toList());
        }
    }

    private String formatarCPF(String cpf) {
        if (cpf == null) return null;
        cpf = cpf.replaceAll("\\D", "");
        if (cpf.length() == 11) {
            return cpf.substring(0, 3) + "." + cpf.substring(3, 6) + "." + cpf.substring(6, 9) + "-" + cpf.substring(9);
        }
        return cpf;
    }

    private String formatarCNPJ(String cnpj) {
        if (cnpj == null) return null;
        cnpj = cnpj.replaceAll("\\D", "");
        if (cnpj.length() == 14) {
            return cnpj.substring(0, 2) + "." +
                    cnpj.substring(2, 5) + "." +
                    cnpj.substring(5, 8) + "/" +
                    cnpj.substring(8, 12) + "-" +
                    cnpj.substring(12);
        }
        return cnpj;
    }

    private String formatarTelefone(String telefone) {
        if (telefone == null) return null;
        telefone = telefone.replaceAll("\\D", "");
        if (telefone.length() == 11) {
            return telefone.substring(0, 2) + telefone.substring(2, 7) + telefone.substring(7);
        } else if (telefone.length() == 10) {
            return telefone.substring(0, 2) + telefone.substring(2, 6) + telefone.substring(6);
        }
        return telefone;
    }
}