// ============================================================================
// gerenciarClientesService.js (VERSÃO OTIMIZADA E NORMALIZADA)
// ============================================================================

const API_URL = 'https://pmg-es-2025-2-ti4-3126100-detours.onrender.com/detours/edicao';

// 🔑 Função helper para adicionar o token em cada requisição
function getAuthHeaders(extraHeaders = {}) {
   const token = localStorage.getItem('token');
   return {
       'Content-Type': 'application/json',
       ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
       ...extraHeaders
   };
}

// ============================================================================
// --- Funções de Usuário ---
// ============================================================================

/**
* Lista todos os clientes
* @returns {Promise<Array>} Array de clientes
*/
export async function listarClientes() {
   const res = await fetch(`${API_URL}/usuario/listar`, {
       headers: getAuthHeaders()
   });
   if (!res.ok) throw new Error('Erro ao listar clientes');

   const data = await res.json();
   return data.lista || []; // sempre retorna array
}

/**
* Busca um cliente pelo ID
* @param {number} id 
* @returns {Promise<Object>} Objeto do cliente
*/
export async function buscarCliente(id) {
   const res = await fetch(`${API_URL}/usuario/get/${id}`, {
       headers: getAuthHeaders()
   });
   if (!res.ok) throw new Error('Usuário não encontrado');

   const data = await res.json();
   return data.usuario || data.data || data; // sempre retorna objeto do cliente
}

/**
* Atualiza dados de um usuário (PATCH)
* @param {Object} camposUsuario 
* @returns {Promise<Object>}
*/
export async function patchUsuario(camposUsuario) {
   const res = await fetch(`${API_URL}/usuario/editar`, {
       method: 'PATCH',
       headers: getAuthHeaders(),
       body: JSON.stringify(camposUsuario),
   });
   if (!res.ok) throw new Error('Erro ao editar usuário');

   return res.json();
}

/**
* Deleta um cliente pelo ID
* @param {number} id 
* @returns {Promise<Object>}
*/
export async function deletarCliente(id) {
   const res = await fetch(`${API_URL}/usuario/deletar?id=${id}`, {
       method: 'DELETE',
       headers: getAuthHeaders()
   });
   if (!res.ok) throw new Error('Erro ao deletar cliente');

   return res.json();
}

/**
* Troca o endereço principal de um usuário
* @param {Object} requestBody 
* @returns {Promise<Object>}
*/
export async function trocarEnderecoPrincipal(requestBody) {
   const res = await fetch(`${API_URL}/usuario/trocarEnderecoPrincipal`, { // ✅ corrigido
       method: 'PATCH',
       headers: getAuthHeaders(),
       body: JSON.stringify(requestBody),
   });
   if (!res.ok) throw new Error('Erro ao trocar endereço principal');

   return res.json();
}

// ============================================================================
// --- Funções de Endereço ---
// ============================================================================

/**
* Salva um novo endereço
* @param {Object} enderecoDTO 
* @returns {Promise<Object>}
*/
export async function salvarNovoEndereco(enderecoDTO) {
   const res = await fetch(`${API_URL}/endereco/salvar`, {
       method: 'POST',
       headers: getAuthHeaders(),
       body: JSON.stringify(enderecoDTO),
   });
   if (!res.ok) throw new Error('Erro ao salvar novo endereço');

   return res.json();
}

/**
* Atualiza um endereço existente
* @param {Object} camposEndereco 
* @returns {Promise<Object>}
*/
export async function atualizarEndereco(camposEndereco) {
   const res = await fetch(`${API_URL}/endereco/atualizar`, {
       method: 'PATCH',
       headers: getAuthHeaders(),
       body: JSON.stringify(camposEndereco),
   });
   if (!res.ok) throw new Error('Erro ao atualizar endereço');

   return res.json();
}

/**
* Deleta um endereço pelo ID
* @param {number} id 
* @returns {Promise<Object>}
*/
export async function deletarEndereco(id) {
   const res = await fetch(`${API_URL}/endereco/deletar?id=${id}`, {
       method: 'DELETE',
       headers: getAuthHeaders()
   });
   if (!res.ok) throw new Error('Erro ao deletar endereço');

   return res.json();
}

/**
* Busca o endereço principal de um usuário
* @param {number} id 
* @returns {Promise<Object|null>} Endereço principal ou null
*/
export async function buscarEnderecoPrincipalDoUsuario(id) {
   const res = await fetch(`${API_URL}/endereco/get/${id}`, {
       headers: getAuthHeaders()
   });
   if (!res.ok) return null;

   return res.json(); // já retorna objeto EnderecoDTO
}

/**
* Lista todos os endereços de um usuário
* @param {number} id 
* @returns {Promise<Array>} Array de endereços
*/
export async function listarTodosEnderecosDoUsuario(id) {
   const res = await fetch(`${API_URL}/endereco/getAll/${id}`, {
       headers: getAuthHeaders()
   });
   if (!res.ok) throw new Error('Erro ao buscar endereços do usuário');

   const data = await res.json();
   return data.lista || []; // sempre retorna array
}