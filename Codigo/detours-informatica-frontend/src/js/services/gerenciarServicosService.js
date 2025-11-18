const API_BASE = "https://pmg-es-2025-2-ti4-3126100-detours.onrender.com/detours/servico";

// Função para tratar respostas
async function tratarResposta(response, acao) {
 if (!response.ok) {
     const textoErro = await response.text();
     console.error(`❌ [${acao}] Erro:`, textoErro);
     throw new Error(`Erro ao ${acao}: ${textoErro}`);
 }
 return await response.json();
}

// Listar todos os serviços
export async function listarServicos() {
 console.log("📤 [listarServicos] GET:", API_BASE);
 const response = await fetch(API_BASE);
 return tratarResposta(response, "listar serviços");
}

// Buscar serviço por ID
export async function buscarServicoPorId(id) {
 console.log("📤 [buscarServicoPorId] GET:", `${API_BASE}/${id}`);
 const response = await fetch(`${API_BASE}/${id}`);
 return tratarResposta(response, `buscar serviço ${id}`);
}

// Criar novo serviço
export async function criarServico(dados) {
 console.log("📤 [criarServico] POST:", API_BASE);
 console.log("📦 Dados enviados:", dados);
 const response = await fetch(API_BASE, {
     method: "POST",
     headers: { "Content-Type": "application/json" },
     body: JSON.stringify(dados)
 });
 return tratarResposta(response, "criar serviço");
}

// Atualizar serviço existente
export async function atualizarServico(id, dados) {
 console.log("📤 [atualizarServico] PATCH:", `${API_BASE}/${id}`);
 console.log("📦 Dados enviados:", dados);
 const response = await fetch(`${API_BASE}/${id}`, {
     method: "PATCH",
     headers: { "Content-Type": "application/json" },
     body: JSON.stringify(dados)
 });
 return tratarResposta(response, `atualizar serviço ${id}`);
}

// Excluir serviço
export async function excluirServico(id) {
 console.log("📤 [excluirServico] DELETE:", `${API_BASE}/${id}`);
 const response = await fetch(`${API_BASE}/${id}`, {
     method: "DELETE"
 });
 return tratarResposta(response, `excluir serviço ${id}`);
}