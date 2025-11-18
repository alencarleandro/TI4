export class Login {
  constructor(loginController) {
    this.loginController = loginController;
  
    this.formContainer = document.querySelector('.login-form');
    if (!this.formContainer) return;
  
    console.log("✅ Login: constructor chamado");
  
    this.emailInput = document.getElementById('email');
    this.senhaInput = document.getElementById('senha');
    this.loginButton = this.formContainer.querySelector('.botao-primario');
  
    this.iniciar();
  }
  
  iniciar() {
    console.log("🚀 Login: iniciando listeners");
  
    this.loginButton.addEventListener('click', async (e) => {
      e.preventDefault();
      await this.handleLogin();
    });
  }
  
  async handleLogin() {
    const email = this.emailInput.value.trim();
    const senha = this.senhaInput.value.trim();
  
    console.log("⚡ Tentativa de login com:", { email, senha });
  
    if (!email || !senha) {
      alert("Por favor, preencha e-mail e senha.");
      return;
    }
  
    const resultado = await this.loginController.loginUsuario({ email, senha });
  
    if (resultado.success) {
      alert(resultado.message);
  
      const usuario = resultado.usuario;
  
      if (usuario) {
        console.log("🔍 Dados completos do usuário recebido:", usuario);
        const isAdminFlag = usuario.isAdmin === true;
  
        console.log("📌 isAdmin flag interpretado como:", isAdminFlag);
  
        if (isAdminFlag) {
          console.log("👑 Usuário é admin, redirecionando para o painel de admin...");
          window.location.href = 'gerenciarClientes.html';
        } else {
          console.log("🙍 Usuário comum, redirecionando para área do cliente...");
          window.location.href = 'telaUsuario.html';
        }
      } else {
        console.warn("⚠ Nenhum objeto 'usuario' encontrado na resposta do login.");
      }
  
    } else {
      alert(`Erro: ${resultado.message}`);
    }
  }
  }