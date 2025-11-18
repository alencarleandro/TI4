package application.dev.dto;

import lombok.Data;

@Data
public class RecuperarSenhaDTO {
    private String token;
    private String novaSenha;
}
