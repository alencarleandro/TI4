package application.dev.enums;

public enum ETier {
    ENTRADA("ENTRADA"),
    INTERMEDIARIO("INTERMEDIARIO"),
    HIGHEND("HIGHEND");

    private final String descricao;

    ETier(String descricao) {
        this.descricao = descricao;
    }

    public String getDescricao() {
        return descricao;
    }
}
