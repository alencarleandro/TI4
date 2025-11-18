import { listarServicos } from "../services/gerenciarServicosService.js";
import { solicitarOrcamento as solicitarOrcamentoAPI } from "../services/ordemDeServicoService.js";
import { getEndereco } from "../services/edicaoUsuarioService.js";

console.log("📂 catalogoClientes.js carregado");

// --- Elementos do DOM ---
const serviceList = document.getElementById("serviceList");
const modalDetalhes = document.getElementById("serviceDetailModal");
const closeModalDetalhesBtn = document.getElementById("closeModal");
const modalServiceName = document.getElementById("modalServiceName");
const modalServiceDescription = document.getElementById("modalServiceDescription");
const modalServicePrice = document.getElementById("modalServicePrice");
const btnSolicitarOrcamentoDetalhes = document.getElementById("btnSolicitarOrcamento");
const modalOrcamento = document.getElementById("orcamentoModal");
const closeModalOrcamentoBtn = document.getElementById("closeOrcamentoModal");
const btnEnviarOrcamento = document.getElementById("btnEnviarOrcamento");
const searchInput = document.getElementById("searchInput");

const loadingOverlay = document.getElementById("loadingOverlay");

// --- Variáveis Globais ---
let enderecoPrincipalId = null;
let todosServicos = [];

// ======================================
// FUNÇÕES DE LOADING
// ======================================

function showLoading() {
  if (loadingOverlay) {
    loadingOverlay.style.display = 'flex';
  }
}

function hideLoading() {
  if (loadingOverlay) {
    loadingOverlay.style.display = 'none';
  }
}


// ======================================
// FUNÇÕES DE RENDERIZAÇÃO E FILTRO
// ======================================

function renderServicos(lista) {
  serviceList.innerHTML = ""; 

  if (!lista || lista.length === 0) {
    serviceList.innerHTML = "<p>Nenhum serviço encontrado.</p>";
    return;
  }

  lista.forEach(servico => {
    serviceList.appendChild(criarCard(servico));
  });
}

function aplicarBusca() {
  const termoBusca = searchInput.value.trim().toLowerCase();

  let servicosFiltrados = [...todosServicos];

  if (termoBusca) {
    servicosFiltrados = servicosFiltrados.filter(servico => {
      const nome = (servico.nome || "").toLowerCase(); 
      const descricao = (servico.descricao || "").toLowerCase();
      
      return nome.includes(termoBusca) || descricao.includes(termoBusca);
    });
  }

  renderServicos(servicosFiltrados);
}

// ======================================
// FUNÇÕES EXISTENTES
// ======================================

function formatarPreco(servico) {
  if (servico.tipoPreco === "FIXO") {
    return `R$ ${servico.valorServico?.valor || "0,00"}`;
  } else if (servico.tipoPreco === "FAIXA") {
    return `R$ ${servico.valorMinimo?.valor || "0,00"} - R$ ${servico.valorMaximo?.valor || "0,00"}`;
  } else {
    return "Sob orçamento";
  }
}

function criarCard(servico) {
  const card = document.createElement("div");
  card.classList.add("service-card");

  card.innerHTML = `
    <img src="${servico.imagemUrl || 'https://via.placeholder.com/150'}" alt="${servico.nome || 'Serviço'}">
    <h3>${servico.nome || "Serviço sem nome"}</h3> 
    <p>${servico.descricao || "Sem descrição"}</p>
    <p class="price">${formatarPreco(servico)}</p>
    <button class="btn btn-primary">Solicitar Orçamento</button>
  `;

  const btn = card.querySelector("button");
  btn.addEventListener("click", (e) => {
    e.stopPropagation();
    abrirModalDetalhes(servico);
  });

  card.addEventListener("click", () => abrirModalDetalhes(servico));

  return card;
}

function abrirModalDetalhes(servico) {
  modalServiceName.textContent = servico.nome || "Serviço sem nome";
  modalServiceDescription.textContent = servico.descricao || "Sem descrição";
  modalServicePrice.textContent = formatarPreco(servico);

  btnSolicitarOrcamentoDetalhes.onclick = () => {
    fecharModal(modalDetalhes);
    abrirModalOrcamento(servico);
  };

  abrirModal(modalDetalhes);
}

async function abrirModalOrcamento(servico) {
  abrirModal(modalOrcamento);
  
  enderecoPrincipalId = null; 

  showLoading();
  try {
    const usuarioId = localStorage.getItem("usuarioId");
    if (usuarioId) {
      const endereco = await getEndereco(usuarioId);
      console.log("📥 Endereço principal recebido:", endereco);

      enderecoPrincipalId = endereco.id;

      document.getElementById("enderecoRua").value = endereco.rua || "";
      document.getElementById("enderecoNumero").value = endereco.numero || "";
      document.getElementById("enderecoBairro").value = endereco.bairro || "";
      document.getElementById("enderecoCidade").value = endereco.cidade || "";
      document.getElementById("enderecoEstado").value = endereco.estado || "";
      document.getElementById("enderecoCEP").value = endereco.cep || "";
    }
  } catch (err) {
    console.error("❌ Erro ao buscar endereço principal:", err);
    alert("Não foi possível carregar seu endereço principal. Verifique seu cadastro.");
  } finally {
    hideLoading();
  }

  btnEnviarOrcamento.onclick = () => {
    enviarSolicitacaoOrcamento(servico);
  };
}

function abrirModal(modal) {
  modal.classList.add("show");
}

function fecharModal(modal) {
  modal.classList.remove("show");
}

async function enviarSolicitacaoOrcamento(servico) {
  showLoading();
  try {
    const usuarioId = localStorage.getItem("usuarioId");
    if (!usuarioId) {
      alert("Você precisa estar logado para solicitar um orçamento.");
      hideLoading(); 
      return;
    }

    if (!enderecoPrincipalId) {
      alert("Não foi possível identificar um endereço principal para a solicitação.");
      hideLoading();
      return;
    }

    const dados = {
      usuarioId: Number(usuarioId),
      servicoId: servico.id,
      enderecoId: enderecoPrincipalId,
      descricao: document.getElementById("descricaoProblema").value,
      contatoPreferencia: document.getElementById("contatoPreferencia").value,
      dataVisita: document.getElementById("dataVisita")?.value || "",
      horaVisita: document.getElementById("horaVisita")?.value || "",
      observacoes: document.getElementById("observacoes").value
    };

    console.log("📤 Enviando para API:", dados);
    await solicitarOrcamentoAPI(dados);
    alert(`✅ Orçamento solicitado para: ${servico.nome}`);
    fecharModal(modalOrcamento);

  } catch (err) {
    console.error("❌ Erro ao solicitar orçamento:", err);
    alert("Erro ao solicitar orçamento");
  } finally {
    hideLoading();
  }
}

// ======================================
// CARREGAMENTO INICIAL E LISTENERS
// ======================================

closeModalDetalhesBtn.addEventListener("click", () => fecharModal(modalDetalhes));
closeModalOrcamentoBtn.addEventListener("click", () => fecharModal(modalOrcamento));

modalDetalhes.addEventListener("click", (e) => {
  if (e.target === modalDetalhes) fecharModal(modalDetalhes);
});
modalOrcamento.addEventListener("click", (e) => {
  if (e.target === modalOrcamento) fecharModal(modalOrcamento);
});

searchInput.addEventListener("input", aplicarBusca);

async function carregarServicos() {
  showLoading();
  try {
    const data = await listarServicos();
    const lista = data.lista || data.data || [];
    
    todosServicos = lista; 
    
    renderServicos(todosServicos); 

  } catch (err) {
    console.error("❌ Erro ao carregar serviços:", err);
    serviceList.innerHTML = "<p>Erro ao carregar serviços.</p>";
  } finally {
    hideLoading();
  }
}

// Inicia a aplicação
carregarServicos();