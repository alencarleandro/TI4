const API_URL = "https://pmg-es-2025-2-ti4-3126100-detours.onrender.com/detours/recuperar-senha";

export async function enviarLinkRecuperacao(email) {
  try {
    const res = await fetch(`${API_URL}/solicitar?email=${encodeURIComponent(email)}`, {
      method: "POST"
    });

    const data = await res.json().catch(() => null);

    if (!res.ok) {
      throw new Error(data?.message || "Erro ao enviar link de recuperação");
    }

    return { success: true, message: data?.message || "Link de recuperação enviado com sucesso!" };
  } catch (err) {
    console.error("Erro em enviarLinkRecuperacao:", err);
    return { success: false, message: err.message };
  }
}

export async function atualizarSenha(usuarioDTO) {
  try {

    /* Entrada esperada
    */

    const res = await fetch(`${API_URL}/atualizar-senha`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(usuarioDTO),
    });

    const data = await res.json().catch(() => null);

    if (!res.ok) {
      throw new Error(data?.message || "Erro ao atualizar senha");
    }

    return { success: true, message: data?.message || "Senha atualizada com sucesso!" };
  } catch (err) {
    console.error("Erro em atualizarSenha:", err);
    return { success: false, message: err.message };
  }
}
