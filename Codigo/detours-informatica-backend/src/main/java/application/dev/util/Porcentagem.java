package application.dev.util;

import jakarta.persistence.Embeddable;
import lombok.Data;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.text.NumberFormat;
import java.text.ParsePosition;
import java.util.Locale;
import java.util.Objects;

@Data
@Embeddable
public class Porcentagem {

    private BigDecimal valor;

    public static boolean isValido(String entrada) {
        if (entrada == null || entrada.trim().isEmpty()) {
            return false;
        }

        try {
            entrada = entrada.trim()
                    .replace("%", "")
                    .replaceAll("\\s+", "")
                    .replaceAll("\\.(?=\\d{3}(,|$))", "");

            if (entrada.contains(".") && !entrada.contains(",")) {
                entrada = entrada.replace(".", ",");
            }

            NumberFormat nf = NumberFormat.getInstance(new Locale("pt", "BR"));
            ParsePosition pos = new ParsePosition(0);
            Number number = nf.parse(entrada, pos);

            return number != null && pos.getIndex() == entrada.length() && number.doubleValue() >= 0;

        } catch (Exception e) {
            return false;
        }
    }

    public Porcentagem() {
        this.valor = BigDecimal.ZERO.setScale(4, RoundingMode.HALF_EVEN);
    }

    public Porcentagem(String valor) {
        try {
            valor = valor.trim()
                    .replace("%", "")
                    .replaceAll("\\s+", "")
                    .replaceAll("\\.(?=\\d{3}(,|$))", "");

            if (valor.contains(".") && !valor.contains(",")) {
                valor = valor.replace(".", ",");
            }

            NumberFormat nf = NumberFormat.getInstance(new Locale("pt", "BR"));
            Number number = nf.parse(valor);
            this.valor = BigDecimal.valueOf(number.doubleValue()).setScale(4, RoundingMode.HALF_EVEN);
        } catch (Exception e) {
            throw new IllegalArgumentException("Valor inválido para Porcentagem: " + valor, e);
        }
    }

    public Porcentagem(double valor) {
        this.valor = BigDecimal.valueOf(valor).setScale(4, RoundingMode.HALF_EVEN);
    }

    public Porcentagem(BigDecimal valor) {
        this.valor = valor.setScale(4, RoundingMode.HALF_EVEN);
    }

    public Porcentagem adicionar(Porcentagem outro) {
        return new Porcentagem(this.valor.add(outro.valor));
    }

    public Porcentagem subtrair(Porcentagem outro) {
        return new Porcentagem(this.valor.subtract(outro.valor));
    }

    public boolean maiorQue(Porcentagem outro) {
        return this.valor.compareTo(outro.valor) > 0;
    }

    public boolean menorQue(Porcentagem outro) {
        return this.valor.compareTo(outro.valor) < 0;
    }

    public boolean maiorOuIgual(Porcentagem outro) {
        return this.valor.compareTo(outro.valor) >= 0;
    }

    public boolean menorOuIgual(Porcentagem outro) {
        return this.valor.compareTo(outro.valor) <= 0;
    }

    public Porcentagem multiplicar(double fator) {
        return new Porcentagem(this.valor.multiply(BigDecimal.valueOf(fator)));
    }

    public BigDecimal aplicarSobre(BigDecimal base) {
        return base.multiply(valor).divide(BigDecimal.valueOf(100), 2, RoundingMode.HALF_EVEN);
    }

    @Override
    public String toString() {
        NumberFormat formatador = NumberFormat.getPercentInstance(new Locale("pt", "BR"));
        formatador.setMinimumFractionDigits(2);
        return formatador.format(valor.divide(BigDecimal.valueOf(100), 4, RoundingMode.HALF_EVEN));
    }

    public BigDecimal comoFator() {
        return valor.divide(BigDecimal.valueOf(100), 6, RoundingMode.HALF_EVEN);
    }

    public String semFormatacao() {
        return valor.stripTrailingZeros().toPlainString() + "%";
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof Porcentagem)) return false;
        Porcentagem that = (Porcentagem) o;
        return Objects.equals(valor, that.valor);
    }

    @Override
    public int hashCode() {
        return Objects.hash(valor);
    }

}
