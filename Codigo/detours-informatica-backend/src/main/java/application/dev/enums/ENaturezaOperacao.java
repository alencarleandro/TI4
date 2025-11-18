package application.dev.enums;

public enum ENaturezaOperacao {
    TRIBUTACAO_MUNICIPIO("Tributação no município"),
    TRIBUTACAO_FORA_MUNICIPIO("Tributação fora do município"),
    ISENCAO("Isenção"),
    IMUNE("Imune"),
    EXIGIBILIDADE_SUSPENSA_DECISAO_JUDICIAL("Exigibilidade suspensa por decisão judicial"),
    EXIGIBILIDADE_SUSPENSA_PROCEDIMENTO_ADMINISTRATIVO("Exigibilidade suspensa por procedimento administrativo");

    private final String descricao;

    ENaturezaOperacao(String descricao) {this.descricao = descricao;}

    public String getDescricao() {
        return descricao;
    }

}
