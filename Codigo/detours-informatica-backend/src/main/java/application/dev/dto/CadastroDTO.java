package application.dev.dto;

import lombok.Data;

@Data
public class CadastroDTO {

    // Comum
    private String tipoUsuario; // "PESSOA_FISICA" ou "PESSOA_JURIDICA"
    private boolean isAdmin;

    // Pessoa Física
    private String nome;
    private String sobrenome;
    private String cpf;
    private String email;
    private String telefone;
    private String senha;

    private String cep;
    private String numero;
    private String complemento;
    private String bairro;
    private String cidade;
    private String estado;
    private String rua;

    // Pessoa Jurídica
    private String razaoSocial;
    private String nomeFantasia;
    private String cnpj;
    private String emailPJ;
    private String telefonePJ;
    private String senhaPJ;

    private String cepPJ;
    private String numeroPJ;
    private String complementoPJ;
    private String bairroPJ;
    private String cidadePJ;
    private String estadoPJ;
    private String ruaPJ;
}