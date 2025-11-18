import { aplicarMascara } from '../utils/maskValidators.js';
import {
  validarEmailCampo,
  validarCPFCampo,
  validarCNPJCampo,
  limparErro
} from '../utils/validators.js';
import {
  listarClientes,
  buscarCliente,
  deletarCliente,
  patchUsuario,
  atualizarEndereco,
  salvarNovoEndereco,
  listarTodosEnderecosDoUsuario,
  buscarEnderecoPrincipalDoUsuario
} from "../services/gerenciarClientesService.js";
import { enviarLinkRecuperacao } from "../services/recuperarSenhaService.js";

const tabelaCorpo = document.getElementById("clientsTableBody");
const searchInput = document.getElementById("searchInput");
const searchBtn = document.getElementById("searchBtn");

const viewModal = document.getElementById("viewClientDetailsModal");
const editModal = document.getElementById("editModal");
const deleteModal = document.getElementById("deleteModal");

const btnSalvarEdicao = document.getElementById("btnSalvarEdicao");
const btnRedefinirSenha = document.getElementById("btnRedefinirSenha");

const loadingOverlay = document.getElementById("loadingOverlay");

let clientes = [];
let clienteSelecionado = null;

// ====================== LOADING ======================
function mostrarLoading() {
  if (loadingOverlay) loadingOverlay.style.display = "flex";
}

function esconderLoading() {
  if (loadingOverlay) loadingOverlay.style.display = "none";
}

// ====================== MODAIS ======================
function abrirModal(modal) {
  modal.classList.add("show");
}

function fecharModal(modal) {
  modal.classList.remove("show");
}

document.addEventListener("click", (e) => {
  if (
    e.target.classList.contains("modal-close") ||
    e.target.classList.contains("btn-secondary")
  ) {
    [viewModal, editModal, deleteModal].forEach(fecharModal);
  }
});

function limparValidacoesFormulario(formElement) {
  const inputs = formElement.querySelectorAll('input');
  inputs.forEach(input => limparErro(input));
}

function validarFormularioEdicao() {
  let ehValido = true;
  const editTelefone = document.getElementById('editTelefone');

  if (!editTelefone.value.trim()) {
    alert("O telefone não pode estar vazio.");
    ehValido = false;
  }

  return ehValido;
}

// ====================== LISTAR ======================
async function carregarClientes() {
  mostrarLoading();
  try {
    clientes = await listarClientes();
    if (!Array.isArray(clientes)) clientes = Object.values(clientes);
    renderTabela(clientes);
  } catch (e) {
    console.error("Erro ao carregar clientes:", e);
    alert("Erro ao carregar clientes: " + e.message);
  } finally {
    esconderLoading();
  }
}

function renderTabela(lista) {
  tabelaCorpo.innerHTML = "";

  if (!lista.length) {
    tabelaCorpo.innerHTML = `<tr><td colspan="4">Nenhum cliente encontrado.</td></tr>`;
    return;
  }

  lista.forEach((cli) => {
    const linha = document.createElement("tr");
    const nome = cli.nome || cli.razaoSocial || "-";
    const cpfCnpj = cli.cpf || cli.cnpj || "-";
    const tipoUsuario = cli.tipoUsuario === "PESSOA_FISICA" ? "Pessoa Física" : "Pessoa Jurídica";

    linha.innerHTML = `
      <td>${nome}</td>
      <td>${cpfCnpj}</td>
      <td>${tipoUsuario}</td>
      <td>
        <button class="btn-sm btn-view" data-id="${cli.id}">Visualizar</button>
        <button class="btn-sm btn-edit" data-id="${cli.id}">Editar</button>
        <button class="btn-sm btn-delete" data-id="${cli.id}">Excluir</button>
      </td>
    `;
    tabelaCorpo.appendChild(linha);
  });
}

// ====================== BUSCA ======================
searchBtn.addEventListener("click", () => {
  const termo = searchInput.value.trim().toLowerCase();
  const termoNumeros = termo.replace(/\D/g, '');

  if (!termo) {
    return renderTabela(clientes);
  }

  const filtrados = clientes.filter((c) => {
    const nomeMatch = (c.nome && c.nome.toLowerCase().includes(termo)) ||
                      (c.razaoSocial && c.razaoSocial.toLowerCase().includes(termo));

    let documentoMatch = false;
    if (termoNumeros.length > 0) {
      const cpfNumeros = c.cpf ? c.cpf.replace(/\D/g, '') : '';
      const cnpjNumeros = c.cnpj ? c.cnpj.replace(/\D/g, '') : '';
      documentoMatch = cpfNumeros.includes(termoNumeros) || cnpjNumeros.includes(termoNumeros);
    }
    return nomeMatch || documentoMatch;
  });

  renderTabela(filtrados);
});

// ====================== CLIQUE NA TABELA ======================
tabelaCorpo.addEventListener("click", async (e) => {
  const id = e.target.dataset.id;
  if (!id) return;

  if (e.target.classList.contains("btn-view")) await abrirVisualizacao(id);
  else if (e.target.classList.contains("btn-edit")) await abrirEdicao(id);
  else if (e.target.classList.contains("btn-delete")) abrirExclusao(id);
});

// ====================== AJUSTAR CAMPOS POR TIPO ======================
function ajustarCamposPorTipo(tipo) {
  const camposPF = document.querySelectorAll(".campo-pf");
  const camposPJ = document.querySelectorAll(".campo-pj");

  if (tipo === "PESSOA_FISICA") {
    camposPF.forEach((el) => (el.style.display = "block"));
    camposPJ.forEach((el) => (el.style.display = "none"));
  } else {
    camposPF.forEach((el) => (el.style.display = "none"));
    camposPJ.forEach((el) => (el.style.display = "block"));
  }
}

// ====================== VISUALIZAÇÃO ======================
async function abrirVisualizacao(id) {
  mostrarLoading();
  try {
    const cliente = await buscarCliente(id);
    clienteSelecionado = cliente;

    ajustarCamposPorTipo(cliente.tipoUsuario);

    if (cliente.tipoUsuario === "PESSOA_FISICA") {
        document.getElementById("viewNome").textContent = cliente.nome || '-';
        document.getElementById("viewSobrenome").textContent = cliente.sobrenome || '-';
    } else {
        document.getElementById("viewRazaoSocial").textContent = cliente.razaoSocial || '-';
        document.getElementById("viewNomeFantasia").textContent = cliente.nomeFantasia || '-';
    }

    document.getElementById("viewCpfCnpj").textContent = cliente.cpf || cliente.cnpj || '-';
    document.getElementById("viewEmail").textContent = cliente.email || '-';
    document.getElementById("viewTelefone").textContent = cliente.telefone || '-';

    const enderecoContainer = document.getElementById("viewEnderecoPrincipal");
    enderecoContainer.innerHTML = "";

    const enderecoPrincipal = await buscarEnderecoPrincipalDoUsuario(cliente.id);

    if (enderecoPrincipal) {
      enderecoContainer.innerHTML = `
        <div class="form-grid">
            <div class="info-group"><label>CEP:</label><span>${enderecoPrincipal.cep || '-'}</span></div>
            <div class="info-group"><label>Complemento:</label><span>${enderecoPrincipal.complemento || '-'}</span></div>
            <div class="info-group full-width"><label>Rua:</label><span>${enderecoPrincipal.rua || '-'}</span></div>
            <div class="info-group"><label>Número:</label><span>${enderecoPrincipal.numero || '-'}</span></div>
            <div class="info-group"><label>Bairro:</label><span>${enderecoPrincipal.bairro || '-'}</span></div>
            <div class="info-group"><label>Cidade:</label><span>${enderecoPrincipal.cidade || '-'}</span></div>
            <div class="info-group"><label>Estado:</label><span>${enderecoPrincipal.estado || '-'}</span></div>
        </div>
      `;
    } else {
      enderecoContainer.innerHTML = "<p>Nenhum endereço principal cadastrado.</p>";
    }

    abrirModal(viewModal);
  } catch (e) {
    console.error("Erro ao carregar cliente para visualização:", e);
    alert("Não foi possível carregar os detalhes do cliente.");
  } finally {
    esconderLoading();
  }
}

// ====================== EDIÇÃO ======================
async function abrirEdicao(id) {
  mostrarLoading();
  try {
    limparValidacoesFormulario(document.getElementById('editForm'));
    const cliente = await buscarCliente(id);
    clienteSelecionado = cliente;

    document.getElementById("editNome").value = cliente.nome || "";
    document.getElementById("editSobrenome").value = cliente.sobrenome || "";
    document.getElementById("editCpfCnpj").value = cliente.cpf || cliente.cnpj || "";
    document.getElementById("editEmail").value = cliente.email || "";
    document.getElementById("editTelefone").value = cliente.telefone || "";

    ajustarCamposPorTipo(cliente.tipoUsuario);

    let endereco = await buscarEnderecoPrincipalDoUsuario(cliente.id);
    if (!endereco) {
      const todosEnderecos = await listarTodosEnderecosDoUsuario(cliente.id);
      endereco = todosEnderecos?.[0] || {};
    }

    document.getElementById("editCep").value = endereco.cep || "";
    document.getElementById("editRua").value = endereco.rua || "";
    document.getElementById("editNumero").value = endereco.numero || "";
    document.getElementById("editComplemento").value = endereco.complemento || "";
    document.getElementById("editBairro").value = endereco.bairro || "";
    document.getElementById("editCidade").value = endereco.cidade || "";
    document.getElementById("editEstado").value = endereco.estado || "";

    if (btnRedefinirSenha) {
      btnRedefinirSenha.disabled = false;
      btnRedefinirSenha.textContent = "Redefinir Senha";
    }

    abrirModal(editModal);
  } catch (e) {
    console.error("Erro ao abrir edição:", e);
  } finally {
    esconderLoading();
  }
}

// ====================== SALVAR EDIÇÃO ======================
btnSalvarEdicao?.addEventListener("click", async () => {
  if (!clienteSelecionado) return alert("Nenhum cliente selecionado.");

  if (!validarFormularioEdicao()) {
    alert("Por favor, corrija os erros indicados no formulário.");
    return;
  }
  mostrarLoading();

  try {
    const camposUsuario = {
      id: clienteSelecionado.id,
      nome: document.getElementById("editNome").value.trim(),
      sobrenome: document.getElementById("editSobrenome").value.trim(),
      telefone: document.getElementById("editTelefone").value.trim(),
    };

    await patchUsuario(camposUsuario);

    const enderecoExistente = clienteSelecionado.enderecos?.[0];
    const endereco = {
      id: enderecoExistente?.id?.toString() || null,
      usuarioId: clienteSelecionado.id,
      cep: document.getElementById("editCep").value.trim(),
      rua: document.getElementById("editRua").value.trim(),
      numero: document.getElementById("editNumero").value.trim(),
      complemento: document.getElementById("editComplemento").value.trim(),
      bairro: document.getElementById("editBairro").value.trim(),
      cidade: document.getElementById("editCidade").value.trim(),
      estado: document.getElementById("editEstado").value.trim(),
    };

    if (endereco.id) await atualizarEndereco(endereco);
    else await salvarNovoEndereco(endereco);

    alert("Cliente atualizado com sucesso!");
    fecharModal(editModal);
    await carregarClientes();
  } catch (e) {
    console.error("Erro ao salvar alterações:", e);
    alert("Erro ao salvar alterações: " + e.message);
  } finally {
    esconderLoading();
  }
});

// ====================== REDEFINIR SENHA ======================
btnRedefinirSenha?.addEventListener("click", async (e) => {
  e.preventDefault(); 
  
  if (!clienteSelecionado) {
    alert("Nenhum cliente selecionado. Abra a edição de um cliente primeiro.");
    return;
  }

  const email = clienteSelecionado.email;
  if (!email) {
    alert("Este cliente não possui um e-mail cadastrado para redefinir a senha.");
    return;
  }

  const originalText = btnRedefinirSenha.textContent;
  btnRedefinirSenha.disabled = true;
  btnRedefinirSenha.textContent = "Enviando...";
  mostrarLoading();

  try {
    const resultado = await enviarLinkRecuperacao(email); 
    
    if (resultado.success) {
      alert("Se o e-mail estiver cadastrado em nosso sistema, um link de recuperação será enviado em breve.");
      fecharModal(editModal);
    } else {
      alert(resultado.message || "Não foi possível enviar o link de redefinição.");
    }

  } catch (error) {
    alert("Erro ao tentar enviar o link: " + error.message);
  } finally {
    esconderLoading();
    if (btnRedefinirSenha.disabled) {
        btnRedefinirSenha.disabled = false;
        btnRedefinirSenha.textContent = originalText;
    }
  }
});

// ====================== EXCLUSÃO ======================
function abrirExclusao(id) {
  const cliente = clientes.find((c) => c.id == id);
  if (!cliente) return;

  clienteSelecionado = cliente;
  document.getElementById("deleteClientName").textContent =
    cliente.nome || cliente.razaoSocial || "-";
  abrirModal(deleteModal);

  const btnConfirmar = deleteModal.querySelector(".btn-danger");
  btnConfirmar.addEventListener(
    "click",
    async () => {
      mostrarLoading();
      try {
        const resposta = await deletarCliente(cliente.id);
        if (resposta.success) {
          alert(resposta.message || "Cliente excluído com sucesso!");
        } else {
          alert("Não foi possível excluir o cliente.");
        }
        fecharModal(deleteModal);
        await carregarClientes();
      } catch (e) {
        console.error("Erro ao excluir cliente:", e);
        alert("Erro ao excluir cliente: " + e.message);
      } finally {
        esconderLoading();
      }
    },
    { once: true }
  );
}

// ====================== INICIALIZAÇÃO ======================
export function inicializarAplicacao() {
  carregarClientes();
}