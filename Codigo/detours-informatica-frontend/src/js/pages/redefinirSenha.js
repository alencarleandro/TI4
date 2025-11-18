import { atualizarSenha } from "../services/recuperarSenhaService.js";
import * as Validators from "../utils/validators.js";

export class RedefinirSenha {
    constructor() {
        this.form = document.getElementById("formularioSenha");
        this.senhaInput = document.getElementById("senha");
        this.confirmarSenhaInput = document.getElementById("confirmarSenha");
        this.botao = document.getElementById("botaoSalvar");

        if (this.form && this.senhaInput && this.confirmarSenhaInput && this.botao) {
            this.init();
        } else {
        }
    }

    init() {
        this.form.addEventListener("submit", async (e) => {
            e.preventDefault();
            await this.redefinir();
        });

        this.senhaInput.addEventListener('input', () => this.verificarValidadeFormulario());
        this.confirmarSenhaInput.addEventListener('input', () => this.verificarValidadeFormulario());
    }

    verificarValidadeFormulario() {
        const senhaValida = Validators.validarSenhaForteCampo(this.senhaInput);
        const senhasCoincidem = this.senhaInput.value === this.confirmarSenhaInput.value;
        const ambosPreenchidos = this.senhaInput.value !== '' && this.confirmarSenhaInput.value !== '';

        if (senhaValida && senhasCoincidem && ambosPreenchidos) {
            this.botao.disabled = false;
        } else {
            this.botao.disabled = true;
        }
    }

    obterTokenDaURL() {
        const params = new URLSearchParams(window.location.search);
        return params.get("token") || "";
    }

    async redefinir() {
        const senha = this.senhaInput.value.trim();
        const confirmarSenha = this.confirmarSenhaInput.value.trim();

        if (!Validators.validarSenhaForteCampo(this.senhaInput)) {
            this.mostrarMensagem("Senha não atende aos requisitos", "erro");
            return;
        }
        if (senha !== confirmarSenha) {
            this.mostrarMensagem("As senhas não coincidem", "erro");
            return;
        }

        const token = this.obterTokenDaURL();
        if (!token) {
            this.mostrarMensagem("Token de recuperação ausente", "erro");
            return;
        }

        this.botao.disabled = true;
        this.botao.textContent = "Salvando...";

        try {
            const usuarioDTO = { token, novaSenha: senha };
            const resultado = await atualizarSenha(usuarioDTO);

            if (resultado.success) {
                alert(resultado.message || "Senha atualizada com sucesso!");
                window.location.href = 'login.html';
            } else {
                this.mostrarMensagem(resultado.message, "erro");
                this.botao.disabled = false;
                this.botao.textContent = "Salvar Nova Senha";
            }

        } catch (error) {
            this.mostrarMensagem(error.message, "erro");
            this.botao.disabled = false;
            this.botao.textContent = "Salvar Nova Senha";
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