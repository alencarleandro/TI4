// ============================================================================
// 1. IMPORTAÇÕES
// ============================================================================
import { Cadastro } from './pages/cadastro.js';
import { Dropdown } from './components/dropdown.js';
import { PasswordToggle } from './utils/PasswordToggle.js';
import { SidebarAccordion } from './components/SidebarAccordion.js';
// As classes de página não precisam ser importadas aqui, pois serão carregadas dinamicamente.

import * as MaskValidators from './utils/maskValidators.js';
import {
  validarCampoVazio,
  validarEmailCampo,
  validarSenhaForteCampo,
  validarConfirmacaoSenha,
  validarCPFCampo,
  validarCNPJCampo,
  validarTelefoneCampo,
  validarCEP
} from './utils/validators.js';
import { cadastrarUsuarioCompleto } from './services/cadastroService.js';
import { loginUsuario } from './services/loginService.js';

// ============================================================================
// 2. FUNÇÕES AUXILIARES
// ============================================================================
function inicializarDropdowns() {
  new Dropdown();
}

function inicializarAccordions() {
  document.querySelectorAll('.nav-module').forEach(el => new SidebarAccordion(el));
}

function inicializarPasswordToggles() {
  document.querySelectorAll('.form-group-password').forEach(el => new PasswordToggle(el));
}

function inicializarSidebarToggle() {
  const sidebarToggle = document.getElementById('sidebar-toggle');
  if (sidebarToggle) {
    sidebarToggle.addEventListener('click', () =>
      document.body.classList.toggle('sidebar-closed')
    );
  }
}

function inicializarModalExemplo() {
  const btnAbrirModal = document.getElementById('btn-abrir-modal-exemplo');
  const modalExemploEl = document.getElementById('modal-exemplo');

  if (btnAbrirModal && modalExemploEl) {
    // Exemplo de inicialização de modal
  }
}

function aplicarMascaras() {
  const mascaras = [
    { id: 'cpf', tipo: 'cpf' },
    { id: 'cnpj', tipo: 'cnpj' },
    { id: 'cep', tipo: 'cep' },
    { id: 'cepPJ', tipo: 'cep' },
    { id: 'telefone', tipo: 'telefone' },
    { id: 'telefonePJ', tipo: 'telefone' },
  ];

  mascaras.forEach(({ id, tipo }) => {
    const input = document.getElementById(id);
    if (input) MaskValidators.aplicarMascara(input, tipo);
  });
}

function isUsuarioAdmin() {
  const usuarioString = localStorage.getItem('usuario');
  if (!usuarioString) {
    return false;
  }
  try {
    const usuario = JSON.parse(usuarioString);
    return usuario && usuario.isAdmin === true;
  } catch (e) {
    console.error("Erro ao parsear dados do usuário no localStorage:", e);
    return false;
  }
}

// ============================================================================
// 3. FUNÇÃO PARA VALIDAR CAMPOS SEM MÁSCARA EM TEMPO REAL
// ============================================================================
function inicializarValidadoresEmTempoReal() {
  const isPaginaCadastro = document.querySelector('.cadastro-container');
  if (!isPaginaCadastro) {
    return;
  }

  // Função 'limparErro' que estava faltando
  const limparErro = (input) => {
    const group = input.closest('.form-group');
    if (group) {
      group.classList.remove('form-group-error');
      const errorText = group.querySelector('.form-error-message');
      if (errorText) {
        errorText.textContent = '';
      }
    }
  };

  const validacoes = [
    { id: 'nome', fn: validarCampoVazio },
    { id: 'sobrenome', fn: validarCampoVazio },
    { id: 'email', fn: validarEmailCampo },
    { id: 'senha', fn: validarSenhaForteCampo },
    { id: 'confirmarsenha', fn: validarConfirmacaoSenha },
    { id: 'razaoSocial', fn: validarCampoVazio },
    { id: 'emailPJ', fn: validarEmailCampo },
    { id: 'senhaPJ', fn: validarSenhaForteCampo },
    { id: 'confirmarsenhaPJ', fn: validarConfirmacaoSenha },
    { id: 'numero', fn: validarCampoVazio },
    { id: 'numeroPJ', fn: validarCampoVazio }
  ];

  validacoes.forEach(({ id, fn }) => {
    const input = document.getElementById(id);
    if (input) {
      input.addEventListener('blur', () => fn(input));
      input.addEventListener('input', () => {
        limparErro(input); // Agora a função existe
      });
    }
  });
}

// ============================================================================
// 4. FUNÇÃO PARA VALIDAR O FORMULÁRIO DE CADASTRO
// ============================================================================
function validarFormularioCadastro(tipo) {
  let ehValido = true;

  const validadoresPF = {
    'nome': validarCampoVazio,
    'sobrenome': validarCampoVazio,
    'email': validarEmailCampo,
    'senha': validarSenhaForteCampo,
    'confirmarsenha': validarConfirmacaoSenha,
    'cpf': validarCPFCampo,
    'telefone': validarTelefoneCampo,
    'cep': validarCEP
  };

  const validadoresPJ = {
    'razaoSocial': validarCampoVazio,
    'emailPJ': validarEmailCampo,
    'senhaPJ': validarSenhaForteCampo,
    'confirmarsenhaPJ': validarConfirmacaoSenha,
    'cnpj': validarCNPJCampo,
    'telefonePJ': validarTelefoneCampo,
    'cepPJ': validarCEP
  };

  const validadoresParaUsar = (tipo === 'pf') ? validadoresPF : validadoresPJ;

  for (const id in validadoresParaUsar) {
    const input = document.getElementById(id);
    const validador = validadoresParaUsar[id];

    if (input && !validador(input)) {
      ehValido = false;
    }
  }

  return ehValido;
}

// ============================================================================
// 5. FUNÇÃO DE CADASTRO UNIFICADA
// ============================================================================
function inicializarCadastro() {
  const botaoCadastrar = document.getElementById('btnCadastrar');
  if (!botaoCadastrar) return;

  botaoCadastrar.addEventListener('click', async (e) => {
    e.preventDefault();

    const tipoCadastroEl = document.querySelector('input[name="tipoCadastro"]:checked');
    if (!tipoCadastroEl) {
      alert("Por favor, selecione o tipo de cadastro.");
      return;
    }
    const tipoCadastro = tipoCadastroEl.value;

    const formularioValido = validarFormularioCadastro(tipoCadastro);
    if (!formularioValido) {
      alert("Por favor, corrija os erros destacados no formulário antes de continuar.");
      return;
    }

    let dadosCadastro;
    if (tipoCadastro === 'pf') {
      dadosCadastro = {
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
    } else {
      dadosCadastro = {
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

    const resultadoCadastro = await cadastrarUsuarioCompleto(dadosCadastro);

    if (resultadoCadastro.success) {
      alert(resultadoCadastro.message);
      window.location.href = 'login.html';
    } else {
      alert('Erro: ' + resultadoCadastro.message);
    }
  });
}

// ============================================================================
// 6. FUNÇÃO DE LOGIN
// ============================================================================
function inicializarLogin() {
  const botaoLogin = document.getElementById('btnLogin');
  if (!botaoLogin) return;

  botaoLogin.addEventListener('click', async (e) => {
    e.preventDefault();

    const email = document.getElementById('email')?.value;
    const senha = document.getElementById('senha')?.value;

    if (!email || !senha) {
      alert('Preencha todos os campos de login.');
      return;
    }

    const resultado = await loginUsuario({ email, senha });

    if (resultado.success) {
      alert('Login realizado com sucesso!');

      const usuario = resultado.usuario;

      localStorage.setItem('usuario', JSON.stringify(usuario));
      localStorage.setItem('usuarioId', usuario.id);

      if (usuario.isAdmin === true) {
        // CORREÇÃO: Admin deve ir para o dashboard primeiro
        window.location.href = 'dashboard.html';
      } else {
        window.location.href = 'telaUsuario.html';
      }
    } else {
      alert('Erro no login: ' + resultado.message);
    }
  });
}

// ============================================================================
// 7. INICIALIZAÇÃO GLOBAL (ÚNICO LISTENER)
// ============================================================================
console.log("🚀 Iniciando aplicação...");

document.addEventListener('DOMContentLoaded', () => {
  // --- INÍCIO DA VERIFICAÇÃO DE ACESSO ---

  const paginasAdmin = [
    // CORREÇÃO: Adicionada 'dashboard.html' às páginas admin
    'dashboard.html',
    'gerenciarClientes.html',
    'gerenciarOrcamentos.html',
    'ordemDeServicoAdmin.html',
    'catalogoAdmin.html'
  ];

  const paginaAtual = window.location.pathname.split('/').pop();
  console.log('[main] Página Atual:', paginaAtual);

  const ehPaginaAdmin = paginasAdmin.includes(paginaAtual);

  if (ehPaginaAdmin && !isUsuarioAdmin()) {
    console.warn("Acesso negado. Usuário não é administrador ou não está logado.");
    alert("Você não tem permissão para acessar esta página. Redirecionando...");

    window.location.href = 'login.html';

    return; // Para a execução para não tentar carregar o resto
  }
  console.log('[main] Permissão de acesso verificada.');

  // --- FIM DA VERIFICAÇÃO DE ACESSO ---

  // --- INÍCIO INICIALIZAÇÃO GLOBAL ---
  inicializarDropdowns();
  inicializarAccordions();
  inicializarPasswordToggles();
  inicializarSidebarToggle();
  inicializarModalExemplo();
  aplicarMascaras();
  inicializarValidadoresEmTempoReal();
  console.log('[main] Componentes globais inicializados.');
  // --- FIM INICIALIZAÇÃO GLOBAL ---


  // --- INÍCIO LÓGICA DO WHATSAPP (MOVIDA PARA CÁ) ---
  try {
    const ehAdmin = isUsuarioAdmin();
    console.log('[layout-switch] detectIsAdmin ->', ehAdmin);

    if (ehAdmin) {
      const btnWhatsApp = document.getElementById('whatsapp-btn');
      if (btnWhatsApp) {
        btnWhatsApp.style.display = 'none';
        console.log('[layout-switch] Botão do WhatsApp ocultado para admin');
      } else {
        console.warn('[layout-switch] Botão do WhatsApp não encontrado no DOM');
      }
    }
  } catch (err) {
    console.error('[layout-switch] Erro ao verificar admin:', err);
  }
  // --- FIM LÓGICA DO WHATSAPP ---


  // --- INÍCIO DOS CARREGADORES DE PÁGINA ---
  console.log('[main] Verificando qual página carregar...');

  if (document.querySelector('.cadastro-container')) {
    console.log('[main] Detectada página de Cadastro.');
    new Cadastro({});
    inicializarCadastro();
  }

  if (document.getElementById('btnLogin')) {
    console.log('[main] Detectada página de Login.');
    inicializarLogin();
  }

  // ===================================================================
  // LÓGICA PARA CARREGAR O DASHBOARD
  // ===================================================================
  if (document.getElementById('kpiOrcPendentes')) { // ID único do dashboard
    console.log('[main] Detectada página do Dashboard. Carregando módulo...');
    import('./pages/dashboard.js')
      .then(modulo => {
        if (modulo.inicializarPaginaDashboard) {
          console.log('✅ dashboard.js importado com sucesso');
          modulo.inicializarPaginaDashboard();
        } else {
          console.error('❌ Função inicializarPaginaDashboard não encontrada no módulo!');
        }
      })
      .catch(err => console.error('❌ Erro ao importar dashboard.js:', err));
  }
  // ===================================================================

  if (document.querySelector('#clientsTableBody')) {
    console.log('[main] Detectada página Gerenciar Clientes.');
    import('./pages/gerenciarClientes.js')
      .then((modulo) => {
        console.log('gerenciarClientes.js importado com sucesso');
        if (modulo.inicializarAplicacao) {
          modulo.inicializarAplicacao();
        } else {
          console.error('Função inicializarAplicacao não encontrada no módulo!');
        }
      })
      .catch(err => console.error('Erro ao importar gerenciarClientes.js:', err));
  }

  if (document.getElementById('formularioRecuperacao')) {
    console.log('[main] Detectada página de Recuperação de Senha.');
    import('./pages/enviarEmailRedefinicao.js').then(({ EnvioEmail }) => new EnvioEmail());
  }

  if (document.getElementById('formularioSenha')) {
    console.log('[main] Detectada página de Redefinição de Senha.');
    import('./pages/redefinirSenha.js').then(({ RedefinirSenha }) => new RedefinirSenha());
  }

  if (document.getElementById('orcamentosTableBody')) {
    console.log('[main] Detectada página Orçamentos do Cliente.');
    import('./pages/orcamentosCliente.js')
      .then(modulo => {
        if (modulo.inicializarPaginaOrcamentos) {
          console.log('orcamentosCliente.js importado com sucesso');
          modulo.inicializarPaginaOrcamentos();
        } else {
          console.error('Função inicializarPaginaOrcamentos não encontrada no módulo!');
        }
      })
      .catch(err => console.error('Erro ao importar orcamentosCliente.js:', err));
  }

  if (document.getElementById('form-edicao-cliente')) {
    console.log('[main] Detectada página Edição de Cliente.');
    import('./pages/editarDadosClientes.js')
      .then(modulo => {
        console.log('editarDadosClientes.js importado com sucesso');
        if (modulo.inicializarPaginaEdicaoCliente) {
          modulo.inicializarPaginaEdicaoCliente();
        } else {
          console.error('Função inicializarPaginaEdicaoCliente não encontrada no módulo!');
        }
      })
      .catch(err => console.error('Erro ao importar editarDadosClientes.js:', err));
  }

  if (document.getElementById('serviceList')) {
    console.log('[main] Detectada página Catálogo Cliente.');
    import('./pages/catalogoClientes.js')
      .then(() => {
        console.log('catalogoClientes.js importado com sucesso');
      })
      .catch(err => console.error('Erro ao importar catalogoClientes.js:', err));
  }

  if (document.getElementById('pedidosTableBody')) {
    console.log('[main] Detectada página Pedidos Cliente.');
    import('./pages/pedidosCliente.js')
      .then(modulo => {
        if (modulo.inicializarPaginaPedidos) {
          console.log('pedidosCliente.js importado com sucesso');
          modulo.inicializarPaginaPedidos();
        } else {
          console.error('Função inicializarPaginaPedidos não encontrada no módulo!');
        }
      })
      .catch(err => console.error('Erro ao importar pedidosCliente.js:', err));
  }

  if (document.getElementById('catalogTableBody')) {
    console.log('[main] Detectada página Gerenciar Catálogo (Serviço).');
    import('./pages/gerenciarServico.js')
      .then((modulo) => {
        console.log('✅ gerenciarServico.js importado e executado com sucesso');
      })
      .catch(err => {
        console.error('❌ Erro ao importar gerenciarServico.js:', err);
      });
  }

  if (document.getElementById('adminOrcamentosTableBody')) {
    console.log('[main] Detectada página Gerenciar Orçamentos.');
    import('./pages/gerenciarOrcamentos.js')
      .then(modulo => {
        if (modulo.inicializar) {
          console.log('gerenciarOrcamentos.js importado com sucesso');
          modulo.inicializar();
        } else {
          console.error('Função inicializar não encontrada no módulo gerenciarOrcamentos.js!');
          _
        }
      })
      .catch(err => console.error('Erro ao importar gerenciarOrcamentos.js:', err));
  }

  if (document.getElementById('cartItemsContainer')) {
    console.log('[main] Detectada página Carrinho.');
    import('./pages/carrinhoClientes.js')
      .then(modulo => {
        if (modulo.inicializarPaginaCarrinho) {
          console.log('carrinhoClientes.js importado com sucesso');
          modulo.inicializarPaginaCarrinho();
        } else {
          console.error('Função inicializarPaginaCarrinho não encontrada no módulo!');
        }
      })
      .catch(err => console.error('Erro ao importar carrinhoClientes.js:', err));
  }


  if (document.getElementById('osAdminTableBody')) {
    console.log('[main] Detectada página Admin OS.');
    import('./pages/ordemDeServicoAdmin.js')
      .then(modulo => {
        if (modulo.inicializarPaginaAdminOS) {
          console.log('gerenciarOrdensDeServico.js importado com sucesso');
          modulo.inicializarPaginaAdminOS();
        } else {
          console.error('Função inicializarPaginaAdminOS não encontrada no módulo!');
        }
      })
      .catch(err => console.error('Erro ao importar gerenciarOrdensDeServico.js:', err));
  }
  // --- FIM DOS CARREGADORES DE PÁGINA ---

  console.log("✅ Todos os componentes foram inicializados com sucesso!");
});

// =========================================================
// CORREÇÃO: Removidos os listeners duplicados e erros de sintaxe.
// O código acima é a única e completa versão do main.js
// =========================================================