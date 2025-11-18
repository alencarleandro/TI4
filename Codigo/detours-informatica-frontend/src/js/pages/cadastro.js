export class Cadastro {
    constructor(cadastroController) {
        console.log("✅ Cadastro: constructor chamado");
        this.cadastroController = cadastroController;

        this.formContainer = document.querySelector('.cadastro-form');
        this.pfCampos = document.querySelector('.pf-campos');
        this.pjCampos = document.querySelector('.pj-campos');
        this.radios = document.querySelectorAll('input[name="tipoCadastro"]');
        this.btnCadastrar = document.getElementById('btnCadastrar');

        // Captura o overlay de loading
        this.loadingOverlay = document.getElementById('loadingOverlay'); //

        if (!this.formContainer || !this.pfCampos || !this.pjCampos || this.radios.length === 0 || !this.btnCadastrar) {
            console.error("❌ Elementos do formulário não encontrados.");
            return;
        }

        this.pjCampos.classList.add('oculto');
        this.iniciar();
    }

    // --- Funções de Loading ---
    showLoading() {
      if (this.loadingOverlay) {
        this.loadingOverlay.style.display = 'flex'; //
      }
    }
  
    hideLoading() {
      if (this.loadingOverlay) {
        this.loadingOverlay.style.display = 'none'; //
      }
    }
    // --- Fim das Funções de Loading ---

    iniciar() {
        console.log("🚀 Cadastro: iniciando listeners");
        this.radios.forEach(radio => {
            radio.addEventListener('change', () => this.trocarCampos(radio.value));
        });

        // Listener de CEP PF
        const cepPF = document.getElementById('cep');
        if (cepPF) {
            cepPF.addEventListener('blur', () => this.buscarEnderecoPorCep('PF'));
        }

        // Listener de CEP PJ
        const cepPJ = document.getElementById('cepPJ');
        if (cepPJ) {
            cepPJ.addEventListener('blur', () => this.buscarEnderecoPorCep('PJ'));
        }

        this.btnCadastrar.addEventListener('click', async (e) => {
            e.preventDefault();
            await this.cadastrarUsuario();
        });
    }

    trocarCampos(tipo) {
        if (tipo === 'pf') {
            this.pfCampos.classList.remove('oculto');
            this.pjCampos.classList.add('oculto');
        } else {
            this.pfCampos.classList.add('oculto');
            this.pjCampos.classList.remove('oculto');
        }
    }

    async buscarEnderecoPorCep(tipo) {
        let cep, prefix;
        if (tipo === 'PF') {
            cep = document.getElementById('cep').value.replace(/\D/g, '');
            prefix = '';
        } else {
            cep = document.getElementById('cepPJ').value.replace(/\D/g, '');
            prefix = 'PJ';
        }

        if (cep.length !== 8) return;

        this.showLoading(); // Mostra o loading
        try {
            const response = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
            const data = await response.json();
            if (data.erro) {
                alert("CEP não encontrado.");
                return;
            }

            document.getElementById(`rua${prefix}`).value = data.logradouro || '';
            document.getElementById(`bairro${prefix}`).value = data.bairro || '';
            document.getElementById(`cidade${prefix}`).value = data.localidade || '';
            document.getElementById(`estado${prefix}`).value = data.uf || '';
        } catch (error) {
            console.error("Erro ao buscar CEP:", error);
            alert("Erro ao buscar CEP. Tente novamente.");
        } finally {
            this.hideLoading(); // Esconde o loading
        }
    }

    async cadastrarUsuario() {
        const dadosCadastro = this.coletarDadosCadastro();

        this.showLoading(); // Mostra o loading
        try {
            const resultado = await this.cadastroController.cadastrarUsuarioCompleto(dadosCadastro);

            if (resultado.success) {
                alert("Cadastro realizado com sucesso!");
                this.limparFormulario();
            } else {
                alert(`Erro no cadastro: ${resultado.message}`);
            }
        } catch (err) {
            console.error("Erro crítico ao cadastrar:", err);
            alert("Ocorreu um erro inesperado ao realizar o cadastro.");
        } finally {
            this.hideLoading(); // Esconde o loading
        }
    }

    coletarDadosCadastro() {
        const tipo = document.querySelector('input[name="tipoCadastro"]:checked').value;

        if (tipo === 'pf') {
            return {
                tipoUsuario: "PESSOA_FISICA",
                isAdmin: false,
                nome: document.getElementById('nome').value.trim(),
                sobrenome: document.getElementById('sobrenome').value.trim(),
                cpf: document.getElementById('cpf').value.trim(),
                email: document.getElementById('email').value.trim(),
                telefone: document.getElementById('telefone').value.trim(),
                senha: document.getElementById('senha').value.trim(),
                cep: document.getElementById('cep').value.trim(),
                numero: document.getElementById('numero').value.trim(),
                complemento: document.getElementById('complemento')?.value.trim() || '',
                bairro: document.getElementById('bairro').value.trim(),
                cidade: document.getElementById('cidade').value.trim(),
                estado: document.getElementById('estado').value.trim(),
                rua: document.getElementById('rua').value.trim()
            };
        } else { // PJ
            return {
                tipoUsuario: "PESSOA_JURIDICA",
                isAdmin: false,
                razaoSocial: document.getElementById('razaoSocial').value.trim(),
                nomeFantasia: document.getElementById('nomeFantasia').value.trim(),
                cnpj: document.getElementById('cnpj').value.trim(),
                emailPJ: document.getElementById('emailPJ').value.trim(),
                telefonePJ: document.getElementById('telefonePJ').value.trim(),
                senhaPJ: document.getElementById('senhaPJ').value.trim(),
                cepPJ: document.getElementById('cepPJ').value.trim(),
                numeroPJ: document.getElementById('numeroPJ').value.trim(),
                complementoPJ: document.getElementById('complementoPJ')?.value.trim() || '',
                bairroPJ: document.getElementById('bairroPJ').value.trim(),
                cidadePJ: document.getElementById('cidadePJ').value.trim(),
                estadoPJ: document.getElementById('estadoPJ').value.trim(),
                ruaPJ: document.getElementById('ruaPJ').value.trim()
            };
        }
    }

    limparFormulario() {
        this.formContainer.querySelectorAll('input[type="text"], input[type="email"], input[type="password"], input[type="tel"]')
            .forEach(input => input.value = '');
    }
}