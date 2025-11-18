const BASE_URL = 'https://pmg-es-2025-2-ti4-3126100-detours.onrender.com/detours/login';

export async function loginUsuario(usuarioDTO) {
try {
  const res = await fetch(`${BASE_URL}/logar`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(usuarioDTO)
  });

  let data;
  try {
    data = await res.json(); // já pega como JSON
  } catch {
    throw new Error("Resposta inválida do servidor");
  }

  if (res.ok && data.success) {
    if (data.usuario) {
      if (typeof data.usuario.admin !== "undefined") {
        data.usuario.isAdmin = data.usuario.admin === true || data.usuario.admin === "true";
        delete data.usuario.admin; // remove o campo original para evitar confusão
      }

      if (typeof data.usuario.isAdmin !== "undefined") {
        data.usuario.isAdmin = data.usuario.isAdmin === true || data.usuario.isAdmin === "true";
      }
    }

    localStorage.setItem('token', data.token);
    localStorage.setItem('usuario', JSON.stringify(data.usuario));

    return {
      success: true,
      message: 'Login realizado com sucesso!',
      usuario: data.usuario
    };
  } else {
    return {
      success: false,
      message: data.message || data.error || 'Erro ao realizar login.'
    };
  }
} catch (err) {
  console.error('❌ Erro ao logar usuário:', err.message);
  return {
    success: false,
    message: 'Erro de conexão com o servidor.'
  };
}
}