import { enviarLinkRecuperacao } from "../services/recuperarSenhaService.js";
import * as Validators from "../utils/validators.js";

export class EnvioEmail {
    constructor() {
        this.init();
    }

    init() {
        const form = document.getElementById("formularioRecuperacao");
        if (form) {
            form.addEventListener("submit", async (e) => {
                e.preventDefault();
                await this.enviar();
            });
        }
    }

    async enviar() {
        const emailInput = document.getElementById("email");
        const email = emailInput.value.trim();
        const botao = document.getElementById("botaoEnviar");

        if (!Validators.validarEmailCampo(emailInput)) {
            this.mostrarMensagem("E-mail inválido", "erro");
            return;
        }

        botao.disabled = true;
        botao.textContent = "Enviando...";

        try {
            const resultado = await enviarLinkRecuperacao(email);
            
            if (resultado.success) {
                alert(resultado.message || "Link de recuperação enviado com sucesso!");
                window.location.href = 'login.html';
            } else {
                this.mostrarMensagem(resultado.message, "erro");
                botao.disabled = false;
                botao.textContent = "Enviar Link de Recuperação";
            }

        } catch (error) {
            this.mostrarMensagem(error.message, "erro");
            botao.disabled = false;
            botao.textContent = "Enviar Link de Recuperação";
        }
    }

    mostrarMensagem(msg, tipo) {
        const mensagemEl = document.getElementById("mensagem");
        if (!mensagemEl) return;
        mensagemEl.textContent = msg;
        mensagemEl.className = `mensagem ${tipo}`;
        mensagemEl.classList.remove("oculto");
    }
}