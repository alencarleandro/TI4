package application.dev.dto;

import application.dev.model.Endereco;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;

@Data
@AllArgsConstructor
@Builder
public class EnderecoDTO {
    private Long id;
    private Long usuario_id;
    private String cep;
    private String complemento;
    private String numero;
    private String bairro;
    private String cidade;
    private String estado;
    private String rua;

    public EnderecoDTO() {}

    public EnderecoDTO(Endereco endereco) {
        System.out.println("📝 Criando EnderecoDTO para id: " + endereco.getId());
        this.usuario_id = (endereco.getUsuario() != null ? endereco.getUsuario().getId() : null);
        this.id = endereco.getId();
        this.complemento = endereco.getComplemento() != null ? endereco.getComplemento() : "";
        this.cep = formatarCEP(endereco.getCep());
        this.numero = endereco.getNumero() != null ? endereco.getNumero() : "";
        this.bairro = endereco.getBairro() != null ? endereco.getBairro() : "";
        this.cidade = endereco.getCidade() != null ? endereco.getCidade() : "";
        this.estado = endereco.getEstado() != null ? endereco.getEstado() : "";
        this.rua = endereco.getRua() != null ? endereco.getRua() : "";
        System.out.println("✅ Campos do EnderecoDTO preenchidos: " + this);
    }

    private String formatarCEP(String cep) {
        if (cep == null) return "";
        cep = cep.replaceAll("\\D", ""); // remove tudo que não é dígito
        if (cep.length() == 8) {
            return cep.substring(0, 5) + "-" + cep.substring(5);
        }
        return cep;
    }
}
