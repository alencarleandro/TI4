package application.dev.enums;

public enum ETipoUsuario {

    PESSOA_FISICA("PESSOA_FISICA"),
    PESSOA_JURIDICA("PESSOA_JURIDICA"),
    ADMINISTRADOR("ADMINISTRADOR");

    private final String descricao;

    ETipoUsuario(String descricao) {
        this.descricao = descricao;
    }

    public String getDescricao() {
        return descricao;
    }

}
