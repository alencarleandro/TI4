package application.dev.util;

import jakarta.persistence.*;
import lombok.Data;

@Data
@MappedSuperclass
public abstract class GerenciavelSimples{

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "id")
    protected long id;

    @Column(name = "isAtivo", nullable = false)
    private Boolean isAtivo = true;

    public abstract boolean valido();
}
