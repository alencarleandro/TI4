import {
    validarSenhaForteCampo,
    validarConfirmacaoSenha,
    limparErro
} from '../utils/validators.js';

import {
    getUsuarioById,
    patchUsuario,
    getAllEnderecos,
    salvarEndereco,
    atualizarEndereco,
    deletarEndereco,
    trocarEnderecoPrincipal,
    deletarUsuario,
    getEndereco,
    getEnderecoPorId
} from '../services/edicaoUsuarioService.js';

import * as MaskValidators from '../utils/maskValidators.js';
import {
    validarCampoVazio,
    validarEmailCampo,
    validarCPFCampo,
    validarCNPJCampo,
    validarTelefoneCampo,
    validarCEP
} from '../utils/validators.js';

let enderecoPrincipalId = null; // Mantido para a função de deletar principal

const loadingOverlay = document.getElementById("loadingOverlay");
let loadingCounter = 0;

// ======================================
// FUNÇÕES DE LOADING (COM CONTADOR)
// ======================================

function showLoading() {
  loadingCounter++;
  if (loadingOverlay) {
    loadingOverlay.style.display = 'flex';
  }
}

function hideLoading() {
  loadingCounter--;
  if (loadingCounter <= 0) {
    if (loadingOverlay) {
      loadingOverlay.style.display = 'none';
    }
    loadingCounter = 0; // Garante que não fique negativo
  }
}


/* ====== TROCA DE LAYOUT ====== */

    function _parsePossibleBoolean(raw) {
    if (raw === true || raw === 'true' || raw === 1 || raw === '1') return true;
    if (raw === false || raw === 'false' || raw === 0 || raw === '0') return false;
    return null;
    }

    function detectIsAdmin() {
    const keys = ['is_admin', 'isAdmin', 'usuario', 'usuarioLogado', 'user', 'userData', 'userInfo'];
    for (const k of keys) {
        const raw = localStorage.getItem(k);
        if (raw == null) continue;

        const maybeBool = _parsePossibleBoolean(raw);
        if (maybeBool !== null) return maybeBool;

        try {
        const obj = JSON.parse(raw);
        if (obj == null) continue;
        if (typeof obj === 'object') {

            const candidates = ['is_admin', 'isAdmin', 'admin', 'role', 'tipo', 'roleName'];
            for (const c of candidates) {
            if (c in obj) {
                const v = obj[c];
                const parsed = _parsePossibleBoolean(v);
                if (parsed !== null) return parsed;
                if (typeof v === 'string' && v.toLowerCase() === 'admin') return true;
                if (typeof v === 'string' && v.toLowerCase() === 'user') return false;
            }
            }
        }
        } catch (e) {

        }
    }
    return false;
    }

    function applyAdminLayout(header, sidebar) {
    if (!header || !sidebar) return;
    header.innerHTML = `
        <div class="header-left">
                <div class="logo">
                <div class="logo-icon">D</div>
                <h1>Detours Informática</h1>
            </div>
            </div>
            <div class="header-right">
                <div class="user-section">
                    <span class="welcome-text">Bem-vindo Administrador!</span>
                    <div class="user-dropdown-container">
                        <button class="user-dropdown-toggle" id="userDropdownToggle">
                            <div class="user-icon">
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M12 12C14.7614 12 17 9.76142 17 7C17 4.23858 14.7614 2 12 2C9.23858 2 7 4.23858 7 7C7 9.76142 9.23858 12 12 12Z" fill="currentColor"/>
                                    <path d="M12 14C7.58172 14 4 17.5817 4 22H20C20 17.5817 16.4183 14 12 14Z" fill="currentColor"/>
                                </svg>
                            </div>
                            <div class="dropdown-arrow">
                                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                    <path d="M7 10L12 15L17 10H7Z" fill="currentColor"/>
                                </svg>
                            </div>
                        </button>
                        <div class="user-dropdown-menu" id="userDropdownMenu">
                            <ul>
                                <li><a href="editarDadosClientes.html" id="editProfile">Editar Dados</a></li>
                                <li class="divider"></li>
                                <li><a href="login.html" id="logout" class="logout-option">Sair da Conta</a></li>
                            </ul>
                            </ul>
                        </div>
                    </div>
                </div>
            </div>
    `;

    sidebar.innerHTML = `
        <h2 class="sidebar-title">MENU LATERAL</h2>
            <nav class="sidebar-nav">
                <ul>
                    <li class="nav-item">
                        <a href="dashboard.html" class="nav-link">
                            <span>Dashboard</span>
                            <svg class="nav-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path d="M9 18L15 12L9 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                            </svg>
                        </a>
                    </li>
                    <li class="nav-item active">
                        <a href="editarDadosClientes.html" class="nav-link">
                            <span>Editar Dados</span>
                            <svg class="nav-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path d="M9 18L15 12L9 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                            </svg>
                        </a>
                    </li>
                    <li class="nav-item">
                        <a href="gerenciarClientes.html" class="nav-link">
                            <span>Gerenciar Clientes</span>
                            <svg class="nav-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path d="M9 18L15 12L9 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                            </svg>
                        </a>
                    </li>
                    <li class="nav-item">
                        <a href="gerenciarOrcamentos.html" class="nav-link">
                            <span>Gerenciar Orçamentos</span>
                            <svg class="nav-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path d="M9 18L15 12L9 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                            </svg>
                        </a>
                    </li>
                    <li class="nav-item">
                        <a href="ordemDeServicoAdmin.html" class="nav-link">
                            <span>Gerenciar Ordens de Serviço</span>
                            <svg class="nav-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path d="M9 18L15 12L9 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                            </svg>
                        </a>
                    </li>
                    <li class="nav-item">
                        <a href="catalogoAdmin.html" class="nav-link">
                            <span>Gerenciar Catálogo</span>
                            <svg class="nav-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                                <path d="M9 18L15 12L9 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                            </svg>
                        </a>
                    </li>
                    <li class="nav-item">
                        <a href="login.html" class="nav-link">
                            <span>Encerrar Sessão</span>
                            <svg class="nav-arrow" width="16" height="16" viewBox="0 0 24 24" fill="none"
                                xmlns="http://www.w3.org/2000/svg">
                                <path d="M9 18L15 12L9 6" stroke="currentColor" stroke-width="2" stroke-linecap="round"
                                    stroke-linejoin="round" />
                            </svg>
                        </a>
                    </li>
                </ul>
            </nav>
    `;

    const toggleBtn = header.querySelector('#userDropdownToggle');
    const menu = header.querySelector('#userDropdownMenu');
    if (toggleBtn && menu) {
        toggleBtn.addEventListener('click', (evt) => {
        evt.stopPropagation();
        menu.classList.toggle('show');
        });
        document.addEventListener('click', () => menu.classList.remove('show'));
    }
    }

    function trySwitchNowOrObserve() {
    try {
        const isAdmin = detectIsAdmin();
        console.log('[layout-switch] detectIsAdmin ->', isAdmin);

        let header = document.querySelector('header');
        let sidebar = document.querySelector('aside.sidebar');

        if (header && sidebar) {
        if (isAdmin) applyAdminLayout(header, sidebar);
        return;
        }

        const observer = new MutationObserver((mutations, obs) => {
        header = document.querySelector('header');
        sidebar = document.querySelector('aside.sidebar');
        if (header && sidebar) {
            console.log('[layout-switch] header/sidebar detectados via MutationObserver');
            if (isAdmin) applyAdminLayout(header, sidebar);
            obs.disconnect();
        }
        });

        observer.observe(document.documentElement || document.body, { childList: true, subtree: true });

        setTimeout(() => {
        header = document.querySelector('header');
        sidebar = document.querySelector('aside.sidebar');
        if (header && sidebar) {
            console.log('[layout-switch] fallback timeout encontrou header/sidebar');
            if (isAdmin) applyAdminLayout(header, sidebar);
            observer.disconnect();
        } else {
            console.warn('[layout-switch] header/sidebar ainda não disponíveis após timeout');
        }
        }, 1000);
    } catch (err) {
        console.error('[layout-switch] erro:', err);
    }
    }

    trySwitchNowOrObserve();

/* ====== FIM DA TROCA DE LAYOUT ====== */

export async function inicializarPaginaEdicaoCliente() {
    const usuarioId = localStorage.getItem('usuarioId');
    if (!usuarioId) {
        alert('Usuário não identificado. Faça login novamente.');
        window.location.href = 'login.html';
        return;
    }

    aplicarMascaras();
    inicializarValidacaoTempoReal(); 
    inicializarModalSenha(usuarioId); 
    
    showLoading();
    try {
        await carregarDadosUsuario(usuarioId);
        await recarregarTodosOsEnderecos(usuarioId);
    } catch (err) {
        console.error("Erro ao inicializar página:", err);
        alert("Erro ao carregar dados. Tente recarregar a página.");
    } finally {
        hideLoading();
    }

    document.getElementById('form-edicao-cliente').addEventListener('submit', async (e) => {
        e.preventDefault();
        await salvarAlteracoes(usuarioId);
    });

    // --- Lógica de Endereço ---
    document.getElementById('btn-novo-endereco').addEventListener('click', () => {
        abrirModalEndereco();
    });

    document.getElementById('save-address-btn').addEventListener('click', async () => {
        await salvarEnderecoModal(usuarioId);
    });

    document.getElementById('cancel-add-edit-modal').addEventListener('click', () => {
        document.getElementById('add-edit-address-modal').style.display = 'none';
    });

    const closeAddressModalBtn = document.getElementById('close-address-modal');
    if (closeAddressModalBtn) {
        closeAddressModalBtn.addEventListener('click', () => {
            document.getElementById('add-edit-address-modal').style.display = 'none';
        });
    }

    const inputCepModal = document.getElementById('input-cep');
    if (inputCepModal) {
        inputCepModal.addEventListener('blur', () => {
            buscarEnderecoPorCEP(inputCepModal.value);
        });
    }
    // --- Fim da Lógica de Endereço ---


    const btnExcluirConta = document.getElementById('btn-excluir-conta');
    if (btnExcluirConta) {
        btnExcluirConta.addEventListener('click', async () => {
            if (confirm('Tem certeza que deseja excluir sua conta? Esta ação não pode ser desfeita.')) {
                showLoading();
                try {
                    await deletarUsuario(usuarioId);
                    alert('Conta excluída com sucesso!');
                    localStorage.clear();
                    window.location.href = 'login.html';
                } catch (err) {
                    console.error("Erro ao excluir conta:", err);
                    alert("Erro ao excluir conta. Tente novamente.");
                } finally {
                    hideLoading();
                }
            }
        });
    }
}

function aplicarMascaras() {
    const mascaras = [{
        id: 'cpf_cnpj',
        tipo: 'cpfOuCnpj'
    }, {
        id: 'telefone',
        tipo: 'telefone'
    }, {
        id: 'input-cep',
        tipo: 'cep'
    }];

    mascaras.forEach(({
        id,
        tipo
    }) => {
        const input = document.getElementById(id);
        if (input) MaskValidators.aplicarMascara(input, tipo);
    });
}

function inicializarValidacaoTempoReal() {
    const validacoes = [{
        id: 'nome',
        fn: validarCampoVazio
    }, {
        id: 'sobrenome',
        fn: validarCampoVazio
    }, {
        id: 'input-cep',
        fn: validarCEP
    }, {
        id: 'telefone',
        fn: validarTelefoneCampo
    }];

    validacoes.forEach(({
        id,
        fn
    }) => {
        const input = document.getElementById(id);
        if (input) {
            input.addEventListener('blur', () => fn(input));
            input.addEventListener('input', () => limparErro(input));
        }
    });
}

function inicializarModalSenha(usuarioId) {
    const openBtn = document.getElementById('btn-abrir-modal-senha');
    const modal = document.getElementById('change-password-modal');
    const closeBtn = document.getElementById('close-password-modal');
    const cancelBtn = document.getElementById('cancel-password-modal');
    const saveBtn = document.getElementById('save-password-modal');

    const senhaInput = document.getElementById('nova_senha_modal');
    const confirmarSenhaInput = document.getElementById('confirmar_senha_modal');
    
    const openModal = () => {
        modal.style.display = 'flex';
        senhaInput.value = '';
        confirmarSenhaInput.value = '';

        // Evita o preenchimento automático do navegador
        senhaInput.setAttribute('autocomplete', 'new-password');
        confirmarSenhaInput.setAttribute('autocomplete', 'new-password');
    };

    const closeModal = () => {
        modal.style.display = 'none';
        senhaInput.value = '';
        confirmarSenhaInput.value = '';
        limparErro(senhaInput);
        limparErro(confirmarSenhaInput);
    };

    openBtn.addEventListener('click', openModal);
    closeBtn.addEventListener('click', closeModal);
    cancelBtn.addEventListener('click', closeModal);
    
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            closeModal();
        }
    });

    saveBtn.addEventListener('click', async () => {
        await salvarNovaSenha(usuarioId);
    });

    senhaInput.addEventListener('blur', () => validarSenhaForteCampo(senhaInput));
    senhaInput.addEventListener('input', () => limparErro(senhaInput));
    
    confirmarSenhaInput.addEventListener('blur', () => validarConfirmacaoSenha(confirmarSenhaInput, senhaInput));
    confirmarSenhaInput.addEventListener('input', () => limparErro(confirmarSenhaInput));
}

async function salvarNovaSenha(usuarioId) {
    const senhaInput = document.getElementById('nova_senha_modal');
    const confirmarSenhaInput = document.getElementById('confirmar_senha_modal');

    const isSenhaForte = validarSenhaForteCampo(senhaInput);
    // Passando senhaInput como referência para comparação
    const isConfirmacaoValida = validarConfirmacaoSenha(confirmarSenhaInput, senhaInput); 

    if (!isSenhaForte || !isConfirmacaoValida) {
        alert('Por favor, corrija os erros indicados no formulário de senha.');
        return;
    }

    const campos = {
        id: usuarioId,
        senha: senhaInput.value
    };

    showLoading();
    try {
        const resultado = await patchUsuario(campos);
        if (resultado.success || resultado.status === 'OK') {
            alert('Senha atualizada com sucesso!');
            document.getElementById('cancel-password-modal').click(); 
        } else {
            alert('Erro ao atualizar senha: ' + (resultado.message || 'Erro desconhecido'));
        }
    } catch (err) {
        console.error("Erro ao salvar nova senha:", err);
        alert('Erro ao atualizar senha.');
    } finally {
        hideLoading();
    }
}


/**
 * ALTERADO: Esta função agora salva APENAS dados do usuário.
 * A lógica de endereço foi movida para recarregarTodosOsEnderecos.
 */
async function carregarDadosUsuario(id) {
    showLoading();
    try {
        const dados = await getUsuarioById(id);
        const usuario = dados?.data || dados?.usuario || dados;
        if (!usuario) {
            alert('Usuário não encontrado.');
            return;
        }

        document.getElementById('nome').value = usuario.nome || '';
        document.getElementById('sobrenome').value = usuario.sobrenome || usuario.razaoSocial || '';
        document.getElementById('cpf_cnpj').value = usuario.cpf || usuario.cnpj || '';
        document.getElementById('email').value = usuario.email || '';
        document.getElementById('telefone').value = usuario.telefone || '';
    } catch (err) {
        console.error("Erro ao carregar dados do usuário:", err);
        alert("Erro ao carregar seus dados.");
    } finally {
        hideLoading();
    }
}

/**
 * ALTERADO: Esta função agora salva Nome, Sobrenome e Telefone.
 */
async function salvarAlteracoes(id) {
    const nomeInput = document.getElementById('nome');
    const sobrenomeInput = document.getElementById('sobrenome');
    const telefoneInput = document.getElementById('telefone');

    let isFormValid = true;

    // Revalida os campos antes de enviar
    if (!validarCampoVazio(nomeInput)) isFormValid = false;
    if (!validarCampoVazio(sobrenomeInput)) isFormValid = false;
    if (!validarTelefoneCampo(telefoneInput)) isFormValid = false;
    
    if (!isFormValid) {
        alert('Por favor, corrija os erros indicados no formulário. Nome, Sobrenome/Razão Social e Telefone são obrigatórios.');
        return;
    }

    const campos = {
        id,
        nome: nomeInput.value,
        sobrenome: sobrenomeInput.value,
        telefone: telefoneInput.value
    };

    showLoading();
    try {
        const resultado = await patchUsuario(campos);
        if (resultado.success || resultado.status === 'OK') {
            alert('Dados atualizados com sucesso!');
        } else {
            alert('Erro ao atualizar: ' + (resultado.message || 'Erro desconhecido'));
        }
    } catch (err) {
        console.error("Erro ao salvar alterações:", err);
        alert('Erro ao atualizar dados.');
    } finally {
        hideLoading();
    }
}

/**
 * NOVO: Esta função agora é a única fonte de verdade para
 * carregar o card principal E a lista de endereços.
 */
async function recarregarTodosOsEnderecos(usuarioId) {
    
    showLoading();
    try {
        // 1. Buscar e Renderizar Endereço Principal
        const enderecoPrincipal = await getEndereco(usuarioId);
        const endereco = enderecoPrincipal?.data || enderecoPrincipal || {};
        const idPrincipal = endereco.id || null;

        // Atualiza a variável global (necessária para a função de deletar principal)
        enderecoPrincipalId = idPrincipal;

        let ruaDisplay = `${endereco.rua || ''}, ${endereco.numero || ''}`;
        if (endereco.complemento) {
            ruaDisplay += ` - ${endereco.complemento}`;
        }

        document.getElementById('principal-rua').textContent = ruaDisplay;
        document.getElementById('principal-bairro').textContent = endereco.bairro || '';
        document.getElementById('principal-cidade-estado').textContent = `${endereco.cidade || ''} - ${endereco.estado || ''}`;
        document.getElementById('principal-cep').textContent = `CEP: ${endereco.cep || ''}`;

        document.querySelector('.editar-principal').onclick = () => abrirModalEndereco(endereco);
        document.querySelector('.excluir-principal').onclick = async () => {
            if (confirm('Deseja excluir o endereço principal?')) {
                showLoading();
                try {
                    await deletarEndereco(endereco.id);
                    await recarregarTodosOsEnderecos(usuarioId);
                } catch (err) {
                    console.error("Erro ao excluir endereço principal:", err);
                    alert("Erro ao excluir endereço.");
                } finally {
                    hideLoading();
                }
            }
        };


        // 2. Buscar e Renderizar Endereços Adicionais
        const dados = await getAllEnderecos(usuarioId);
        const container = document.getElementById('addresses-container');
        container.innerHTML = ''; // Limpa a lista antiga

        // Filtra usando o idPrincipal que acabamos de buscar
        const listaEnderecos = (dados?.data || dados).filter(e => e.id !== idPrincipal);

        if (Array.isArray(listaEnderecos) && listaEnderecos.length > 0) {
            listaEnderecos.forEach(endereco => adicionarEnderecoNaLista(endereco, usuarioId));
        } else {
            container.innerHTML = '<p>Nenhum endereço adicional cadastrado.</p>';
        }
    } catch (err) {
        console.error("Erro ao carregar endereços:", err);
        alert('Erro ao carregar endereços.');
    } finally {
        hideLoading();
    }
}

/**
 * FUNÇÃO 'carregarEnderecos' FOI REMOVIDA
 * Sua lógica foi movida para 'recarregarTodosOsEnderecos'
 */
// async function carregarEnderecos(usuarioId) { ... }


/**
 * ALTERADO: Os listeners agora chamam a nova função centralizada
 */
function adicionarEnderecoNaLista(endereco, usuarioId) {
    const container = document.getElementById('addresses-container');
    const card = document.createElement('div');
    card.classList.add('card-endereco');

    // --- Lógica para complemento (CARDS ADICIONAIS) ---
    let complementoHtml = '';
    if (endereco.complemento) {
        complementoHtml = `<p>${endereco.complemento}</p>`;
    }
    // --- Fim da lógica ---

    card.innerHTML = `
        <div class="card-header">
            <label>
                <input type="radio" name="enderecoPrincipal" value="${endereco.id}">
                Tornar Principal
            </label>
            <div class="card-actions">
                <button type="button" class="btn-text btn-editar" data-id="${endereco.id}">Editar</button>
                <button type="button" class="btn-text btn-excluir" data-id="${endereco.id}">Excluir</button>
            </div>
        </div>
        <div class="card-body">
            <p>${endereco.rua || ''}, ${endereco.numero || ''}</p>
            ${complementoHtml} <p>${endereco.bairro || ''}</p>
            <p>${endereco.cidade || ''} - ${endereco.estado || ''}</p>
            <p>CEP: ${endereco.cep || ''}</p>
        </div>
    `;

    container.appendChild(card);

    card.querySelector('input[type="radio"]').addEventListener('change', async () => {
        if (confirm('Deseja definir este endereço como principal?')) {
            showLoading();
            try {
                await trocarEnderecoPrincipal({
                    usuarioId: usuarioId,
                    enderecoId: endereco.id
                });
                alert('Endereço principal atualizado!');
                // --- CHAMADA ALTERADA ---
                await recarregarTodosOsEnderecos(usuarioId); 
            } catch (err) {
                console.error("Erro ao trocar endereço principal:", err);
                alert("Erro ao trocar endereço.");
            } finally {
                hideLoading();
            }
        }
    });

    card.querySelector('.btn-editar').addEventListener('click', async () => {
        showLoading();
        try {
            const enderecoCompleto = await getEnderecoPorId(endereco.id);
            const dadosEndereco = enderecoCompleto?.data || enderecoCompleto;
            abrirModalEndereco(dadosEndereco || {});
        } catch (error) {
            console.error('Erro ao carregar endereço para edição:', error);
            alert('Erro ao carregar endereço para edição.');
        } finally {
            hideLoading();
        }
    });

    card.querySelector('.btn-excluir').addEventListener('click', async () => {
        if (confirm('Deseja excluir este endereço?')) {
            showLoading();
            try {
                await deletarEndereco(endereco.id);
                // --- CHAMADA ALTERADA ---
                await recarregarTodosOsEnderecos(usuarioId);
            } catch (err) {
                console.error("Erro ao excluir endereço adicional:", err);
                alert("Erro ao excluir endereço.");
            } finally {
                hideLoading();
            }
        }
    });
}


function abrirModalEndereco(endereco = null) {
    const modal = document.getElementById('add-edit-address-modal');
    modal.style.display = 'flex';

    const tituloModal = document.getElementById('modal-title');
    if (endereco && endereco.id) {
        tituloModal.textContent = 'Editar Endereço';
    } else {
        tituloModal.textContent = 'Adicionar Novo Endereço';
    }

    document.getElementById('edit-id').value = endereco?.id || '';
    document.getElementById('input-cep').value = endereco?.cep || '';
    document.getElementById('input-street').value = endereco?.rua || '';
    document.getElementById('input-number').value = endereco?.numero || '';
    document.getElementById('input-complemento').value = endereco?.complemento || '';
    document.getElementById('input-neighborhood').value = endereco?.bairro || '';
    document.getElementById('input-city').value = endereco?.cidade || '';
    document.getElementById('input-state').value = endereco?.estado || '';
}

/**
 * ALTERADO: Ao salvar, chama a nova função centralizada
 */
async function salvarEnderecoModal(usuarioId) {
    const id = document.getElementById('edit-id').value;
    const complemento = document.getElementById('input-complemento').value;
    let resultado;

    showLoading();
    try {
        if (id) {
            const camposUpdate = {
                id: id,
                cep: document.getElementById('input-cep').value,
                rua: document.getElementById('input-street').value,
                numero: document.getElementById('input-number').value,
                complemento: complemento,
                bairro: document.getElementById('input-neighborhood').value,
                cidade: document.getElementById('input-city').value,
                estado: document.getElementById('input-state').value
            };
            resultado = await atualizarEndereco(camposUpdate);
        } else {
            const enderecoDTO = {
                usuario_id: usuarioId,
                cep: document.getElementById('input-cep').value,
                rua: document.getElementById('input-street').value,
                numero: document.getElementById('input-number').value,
                complemento: complemento,
                bairro: document.getElementById('input-neighborhood').value,
                cidade: document.getElementById('input-city').value,
                estado: document.getElementById('input-state').value
            };
            resultado = await salvarEndereco(enderecoDTO);
        }

        if (resultado.success || resultado.status === 'OK') {
            alert('Endereço salvo com sucesso!');
            document.getElementById('add-edit-address-modal').style.display = 'none';

            await recarregarTodosOsEnderecos(usuarioId);

        } else {
            alert('Erro ao salvar endereço: ' + (resultado.message || 'Erro desconhecido'));
        }
    } catch (err) {
        console.error("Erro ao salvar endereço:", err);
        alert("Erro ao salvar endereço.");
    } finally {
        hideLoading();
    }
}

async function buscarEnderecoPorCEP(cep) {
    cep = cep.replace(/\D/g, '');
    if (cep.length !== 8) {
        return;
    }

    showLoading();
    try {
        const res = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
        const data = await res.json();

        if (data.erro) {
            alert('CEP não encontrado.');
            return;
        }

        document.getElementById('input-street').value = data.logradouro || '';
        document.getElementById('input-neighborhood').value = data.bairro || '';
        document.getElementById('input-city').value = data.localidade || '';
        document.getElementById('input-state').value = data.uf || '';
        
        // Foca no campo 'número' após preencher
        document.getElementById('input-number').focus();
    } catch (error) {
        console.error('Erro ao buscar CEP:', error);
        alert('Erro ao buscar o CEP. Tente novamente.');
    } finally {
        hideLoading();
    }
}

// ====== OCULTAR WHATSAPP PARA ADMIN ======
document.addEventListener('DOMContentLoaded', () => {
    try {
        const isAdmin = detectIsAdmin();
        console.log('[whatsapp-check] Usuário admin?', isAdmin);

        if (!isAdmin) return; // se não for admin, sai

        const hideWhatsAppBtn = () => {
            const whatsappBtn = document.getElementById('whatsapp-btn');
            if (whatsappBtn) {
                whatsappBtn.style.display = 'none';
                console.log('[whatsapp-check] Botão do WhatsApp ocultado para admin');
                return true;
            }
            return false;
        };

        // tenta ocultar imediatamente
        if (!hideWhatsAppBtn()) {
            // se ainda não existir, observa o DOM até aparecer
            const observer = new MutationObserver(() => {
                if (hideWhatsAppBtn()) observer.disconnect();
            });
            observer.observe(document.body, { childList: true, subtree: true });
        }
    } catch (err) {
        console.error('[whatsapp-check] erro:', err);
    }
});