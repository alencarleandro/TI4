const BASE_URL = 'https://pmg-es-2025-2-ti4-3126100-detours.onrender.com/detours/cadastro';

function getAuthHeaders(extraHeaders = {}) {
  const token = localStorage.getItem('token');
  return {
    'Content-Type': 'application/json',
    ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
    ...extraHeaders
  };
}


export async function cadastrarUsuarioCompleto(dadosCadastro) {
  try {
      const res = await fetch(`${BASE_URL}/usuario`, {
          method: 'POST',
          headers: getAuthHeaders(),
          body: JSON.stringify(dadosCadastro)
      });
  
      const data = await res.json();
      if (!res.ok) throw new Error(data?.message || "Erro desconhecido");
  
      return { success: true, message: "Cadastro realizado com sucesso!" };
  } catch (err) {
      console.error('Erro ao cadastrar usuário completo:', err);
      return { success: false, message: err.message };
  }
  }