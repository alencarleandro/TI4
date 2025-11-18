package application.dev.service;

import lombok.RequiredArgsConstructor;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.SimpleMailMessage;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.stereotype.Service;

@Service
@RequiredArgsConstructor
public class EmailService {

    private final JavaMailSender javaMailSender;


    @Value("${spring.mail.username}")
    private String remetente;

    /**
     * Método para enviar um e-mail de texto simples.
     * @param destinatario O e-mail de quem vai receber a mensagem.
     * @param titulo O assunto (título) do e-mail.
     * @param corpo O conteúdo da mensagem.
     */
    public void enviarEmailTexto(String destinatario, String titulo, String corpo) {
        try {
            SimpleMailMessage mensagem = new SimpleMailMessage();
            mensagem.setFrom(remetente);
            mensagem.setTo(destinatario);
            mensagem.setSubject(titulo);
            mensagem.setText(corpo);

            javaMailSender.send(mensagem);
            System.out.println("LOG: E-mail de '" + titulo + "' enviado com sucesso para: " + destinatario);
        } catch (Exception e) {
            System.err.println("ERRO: Falha ao enviar o e-mail: " + e.getMessage());
        }
    }
}