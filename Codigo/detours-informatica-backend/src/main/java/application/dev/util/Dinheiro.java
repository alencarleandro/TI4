package application.dev.util;

import jakarta.persistence.Embeddable;
import lombok.Data;

import java.math.BigDecimal;
import java.math.RoundingMode;
import java.text.Normalizer;
import java.text.NumberFormat;
import java.util.Locale;
import java.util.Objects;

@Data
@Embeddable
public class Dinheiro implements Comparable<Dinheiro>{

    private BigDecimal valor;

    public static boolean isValido(String entrada) {
        if (entrada == null || entrada.trim().isEmpty()) {
            return false;
        }

        entrada = entrada.trim()
                .replaceAll("R\\$\\s*", "")
                .replaceAll("\\s+", "")
                .replaceAll("\\.(?=\\d{3}(,|$))", "");

        if (!entrada.matches("\\d+(,\\d{1,2})?")) {
            return false;
        }

        try {
            if (entrada.contains(".") && !entrada.contains(",")) {
                entrada = entrada.replace(".", ",");
            }

            NumberFormat nf = NumberFormat.getInstance(new Locale("pt", "BR"));
            Number number = nf.parse(entrada);
            return number.doubleValue() >= 0;

        } catch (Exception e) {
            return false;
        }
    }


    public Dinheiro() {
        this.valor = BigDecimal.ZERO.setScale(2, RoundingMode.HALF_EVEN);
    }

    public Dinheiro(String valor) {
        try {
            valor = valor.replace("\u00A0", "");

            valor = Normalizer.normalize(valor, Normalizer.Form.NFKC)
                    .replaceAll("[\\p{Zs}]", "");

            valor = valor.trim()
                    .replaceAll("R\\$\\s*", "")
                    .replaceAll("\\.(?=\\d{3}(,|$))", "");

            if (valor.contains(".") && !valor.contains(",")) {
                valor = valor.replace(".", ",");
            }

            NumberFormat nf = NumberFormat.getInstance(new Locale("pt", "BR"));
            Number number = nf.parse(valor);
            this.valor = BigDecimal.valueOf(number.doubleValue()).setScale(2, RoundingMode.HALF_EVEN);
        } catch (Exception e) {
            throw new IllegalArgumentException("Valor inválido para Dinheiro: " + valor, e);
        }
    }


    public Dinheiro(double valor) {
        this.valor = new BigDecimal(valor).setScale(2, RoundingMode.HALF_EVEN);
    }

    public Dinheiro(int valor) {
        this.valor = new BigDecimal(valor).setScale(2, RoundingMode.HALF_EVEN);
    }

    public Dinheiro(BigDecimal valor) {
        this.valor = valor.setScale(2, RoundingMode.HALF_EVEN);
    }

    public Dinheiro adicionar(Dinheiro outro) {
        return new Dinheiro(this.valor.add(outro.valor));
    }

    public void adicionarESalvar(Dinheiro outro) {
        this.valor = this.valor.add(outro.valor);
    }

    public Dinheiro subtrair(Dinheiro outro) {
        return new Dinheiro(this.valor.subtract(outro.valor));
    }

    public Dinheiro dividir(Dinheiro outro) {
        return new Dinheiro(this.valor.divide(outro.valor, 2, RoundingMode.HALF_UP));
    }

    public Dinheiro dividir(BigDecimal divisor) {
        if (divisor.compareTo(BigDecimal.ZERO) == 0) {
            throw new ArithmeticException("Divisão por zero.");
        }
        return new Dinheiro(this.valor.divide(divisor, 2, RoundingMode.HALF_EVEN));
    }

    public Dinheiro dividir(int divisor) {
        if (divisor == 0) {
            throw new ArithmeticException("Divisão por zero.");
        }
        return new Dinheiro(this.valor.divide(BigDecimal.valueOf(divisor), 2, RoundingMode.HALF_EVEN));
    }


    public Dinheiro multiplicar(BigDecimal fator) {
        return new Dinheiro(this.valor.multiply(fator).setScale(2, RoundingMode.HALF_EVEN));
    }

    public Dinheiro multiplicar(int fator) {
        return new Dinheiro(this.valor.multiply(BigDecimal.valueOf(fator)));
    }

    public Dinheiro multiplicar(double fator) {
        return new Dinheiro(this.valor.multiply(BigDecimal.valueOf(fator)));
    }

    public Dinheiro multiplicar(String fator) {
        try {
            fator = fator.trim()
                    .replaceAll("R\\$\\s*", "")
                    .replaceAll("\\s+", "")
                    .replaceAll("\\.(?=\\d{3}(,|$))", "");

            if (fator.contains(".") && !fator.contains(",")) {
                fator = fator.replace(".", ",");
            }

            NumberFormat nf = NumberFormat.getInstance(new Locale("pt", "BR"));
            Number number = nf.parse(fator);
            return multiplicar(number.doubleValue());
        } catch (Exception e) {
            throw new IllegalArgumentException("Fator inválido para multiplicação: " + fator, e);
        }
    }

    public Dinheiro multiplicar(Dinheiro outro) {
        return new Dinheiro(this.valor.multiply(outro.valor));
    }

    @Override
    public String toString() {
        NumberFormat formatador = NumberFormat.getCurrencyInstance(new Locale("pt", "BR"));
        return formatador.format(valor);
    }

    public float toFloat() {
        return valor.floatValue();
    }

    public String semFormatacao() {
        return this.toString()
                .replace("R$ ", "")
                .replace(" ", "")
                .replace("R$", "")
                .replace(" ", "");
    }

    @Override
    public boolean equals(Object o) {
        if (this == o) return true;
        if (!(o instanceof Dinheiro)) return false;
        Dinheiro dinheiro = (Dinheiro) o;
        return Objects.equals(valor, dinheiro.valor);
    }

    @Override
    public int hashCode() {
        return Objects.hash(valor);
    }

    public boolean maiorQue(Dinheiro outro) {
        return this.valor.compareTo(outro.valor) > 0;
    }

    public boolean menorQue(Dinheiro outro) {
        return this.valor.compareTo(outro.valor) < 0;
    }

    public boolean maiorOuIgual(Dinheiro outro) {
        return this.valor.compareTo(outro.valor) >= 0;
    }

    public boolean menorOuIgual(Dinheiro outro) {
        return this.valor.compareTo(outro.valor) <= 0;
    }

    @Override
    public int compareTo(Dinheiro outro) {
        if (outro == null || outro.valor == null) return 1;
        return this.valor.compareTo(outro.valor);
    }

}
