package application.dev.enums;

public enum EResponsavelIss {
    TOMADOR("TOMADOR"),
    PRESTADOR("PRESTADOR");

    private final String descricao;

    EResponsavelIss(String descricao) {
        this.descricao = descricao;
    }

    public String getDescricao() {
        return descricao;
    }

}
