const API_BASE = "https://pmg-es-2025-2-ti4-3126100-detours.onrender.com/detours/ordemDeServico";

// Função para tratar respostas
async function tratarResposta(response, acao) {
  if (!response.ok) {
    const textoErro = await response.text();
    console.error(`❌ [${acao}] Erro:`, textoErro);
    throw new Error(`Erro ao ${acao}: ${textoErro}`);
  }
  const text = await response.text();
  return text ? JSON.parse(text) : {};
}

// Criar nova OS
export async function criarOS(dados) {
  console.log("📤 [criarOS] POST:", `${API_BASE}/create`);
  console.log("📦 Dados enviados:", dados);
  const response = await fetch(`${API_BASE}/create`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(dados)
  });
  return tratarResposta(response, "criar OS");
}

// Solicitar orçamento
export async function solicitarOrcamento(dados) {
  console.log("📤 [solicitarOrcamento] POST:", `${API_BASE}/solicitarOrcamento`);
  console.log("📦 Dados enviados:", dados);
  const response = await fetch(`${API_BASE}/solicitarOrcamento`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(dados)
  });
  return tratarResposta(response, "solicitar orçamento");
}

// Aprovar orçamento (pelo Admin)
export async function aprovarOrcamento(id, dados) {
  console.log("📤 [aprovarOrcamento] PATCH:", `${API_BASE}/aprovar/${id}`);
  console.log("📦 Dados enviados:", dados);
  const response = await fetch(`${API_BASE}/aprovar/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(dados)
  });
  return tratarResposta(response, `aprovar orçamento ${id}`);
}

// Recusar orçamento (pelo Admin)
export async function recusarOrcamento(id, dados) {
  console.log("📤 [recusarOrcamento] PATCH:", `${API_BASE}/recusar/${id}`);
  console.log("📦 Dados enviados:", dados);
  const response = await fetch(`${API_BASE}/recusar/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(dados)
  });
  return tratarResposta(response, `recusar orçamento ${id}`);
}

// Cancelar um orçamento ou OS
export async function cancelarOrcamento(id, dados = {}) {
  console.log("📤 [cancelarOrcamento] PATCH:", `${API_BASE}/cancelar/${id}`);
  console.log("📦 Dados enviados:", dados);
  const response = await fetch(`${API_BASE}/cancelar/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(dados)
  });
  return tratarResposta(response, `cancelar orçamento ${id}`);
}

// Aceitar orçamento (pelo Cliente)
export async function aceitarOrcamento(id) {
  console.log("📤 [aceitarOrcamento] PATCH:", `${API_BASE}/aceitar/${id}`);
  const response = await fetch(`${API_BASE}/aceitar/${id}`, {
    method: "PATCH"
  });
  return tratarResposta(response, `aceitar orçamento ${id}`);
}


// ================================================================
// NOVA FUNÇÃO PARA O PAGAMENTO SIMULADO
// ================================================================
/**
 * Finaliza o pagamento simulado de uma OS que está aguardando pagamento.
 * @param {number} id - O ID da OS.
 */
export async function finalizarPagamento(id) {
  console.log("📤 [finalizarPagamento] PATCH:", `${API_BASE}/pagamento/finalizar/${id}`);
  const response = await fetch(`${API_BASE}/pagamento/finalizar/${id}`, {
    method: "PATCH"
  });
  return tratarResposta(response, `finalizar pagamento ${id}`);
}
// ================================================================


// Atualizar status da OS
export async function atualizarStatus(id, dados) {
  console.log("📤 [atualizarStatus] PATCH:", `${API_BASE}/status/${id}`);
  console.log("📦 Dados enviados:", dados);
  const response = await fetch(`${API_BASE}/status/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(dados)
  });
  return tratarResposta(response, `atualizar status OS ${id}`);
}

// Listar orçamentos pendentes (admin)
export async function listarOrcamentosPendentes() {
  console.log("📤 [listarOrcamentosPendentes] GET:", `${API_BASE}/orcamentosPendentes`);
  const response = await fetch(`${API_BASE}/orcamentosPendentes`);
  return tratarResposta(response, "listar orçamentos pendentes");
}

// Listar todas OS (admin)
export async function listarTodasOS() {
  console.log("📤 [listarTodasOS] GET:", `${API_BASE}/admin/os`);
  const response = await fetch(`${API_BASE}/admin/os`);
  return tratarResposta(response, "listar todas OS");
}

// Listar OS de um usuário
export async function listarOSUsuario(usuarioId) {
  console.log("📤 [listarOSUsuario] GET:", `${API_BASE}/usuario/os/${usuarioId}`);
  const response = await fetch(`${API_BASE}/usuario/os/${usuarioId}`);
  return tratarResposta(response, `listar OS do usuário ${usuarioId}`);
}

// Listar todas OS (genérico)
export async function listarOS() {
  console.log("📤 [listarOS] GET:", `${API_BASE}/getAll`);
  const response = await fetch(`${API_BASE}/getAll`);
  return tratarResposta(response, "listar OS");
}

// Buscar OS por ID
export async function buscarOSPorId(id) {
  console.log("📤 [buscarOSPorId] GET:", `${API_BASE}/get/${id}`);
  const response = await fetch(`${API_BASE}/get/${id}`);
  return tratarResposta(response, `buscar OS ${id}`);
}


//AtualizaOS
export async function atualizarOS(dados) {
  const url = `${API_BASE}/admin/atualizarStatus`;
  console.log("📤 [atualizarOS] PATCH:", url);
  console.log("📦 Dados enviados:", dados);
  
  const response = await fetch(url, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(dados)
  });
  return tratarResposta(response, "atualizar OS");
}



// Excluir OS
export async function excluirOS(id) {
  console.log("📤 [excluirOS] DELETE:", `${API_BASE}/delete?id=${id}`);
  const response = await fetch(`${API_BASE}/delete?id=${id}`, {
    method: "DELETE"
  });
  return tratarResposta(response, `excluir OS ${id}`);
}

// Listar serviços de uma OS
export async function listarServicosOS(id) {
  console.log("📤 [listarServicosOS] GET:", `${API_BASE}/getAll/servicos/${id}`);
  const response = await fetch(`${API_BASE}/getAll/servicos/${id}`);
  return tratarResposta(response, `listar serviços da OS ${id}`);
}

// Listar peças de uma OS
export async function listarPecasOS(id) {
  console.log("📤 [listarPecasOS] GET:", `${API_BASE}/getAll/pecas/${id}`);
  const response = await fetch(`${API_BASE}/getAll/pecas/${id}`);
  return tratarResposta(response, `listar peças da OS ${id}`);
}