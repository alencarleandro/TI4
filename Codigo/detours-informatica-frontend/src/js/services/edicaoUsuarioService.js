const API_BASE = 'https://pmg-es-2025-2-ti4-3126100-detours.onrender.com/detours/edicao';

async function request(url, options = {}) {
try {
    const res = await fetch(url, {
        ...options,
        headers: {
            'Content-Type': 'application/json',
            ...(options.headers || {})
        }
    });

    if (!res.ok) {
        const errorText = await res.text();
        throw new Error(`Erro ${res.status}: ${errorText}`);
    }

    return res.json();
} catch (err) {
    console.error("Erro na requisição:", err);
    throw err;
}
}

// ================= Usuário =================

export async function listarUsuarios() {
return request(`${API_BASE}/usuario/listar`);
}

export async function getUsuarioById(id) {
return request(`${API_BASE}/usuario/get/${id}`);
}

export async function patchUsuario(campos) {
return request(`${API_BASE}/usuario/editar`, {
    method: 'PATCH',
    body: JSON.stringify(campos)
});
}

export async function deletarUsuario(id) {
return request(`${API_BASE}/usuario/deletar?id=${id}`, {
    method: 'DELETE'
});
}

export async function trocarEnderecoPrincipal(requestBody) {
return request(`${API_BASE}/usuario/trocarEnderecoPrincipal`, {
    method: 'PATCH',
    body: JSON.stringify(requestBody)
});
}

// ================= Endereço =================

export async function salvarEndereco(enderecoDTO) {
return request(`${API_BASE}/endereco/salvar`, {
    method: 'POST',
    body: JSON.stringify(enderecoDTO)
});
}

export async function atualizarEndereco(campos) {
return request(`${API_BASE}/endereco/atualizar`, {
    method: 'PATCH',
    body: JSON.stringify(campos)
});
}

export async function deletarEndereco(id) {
return request(`${API_BASE}/endereco/deletar?id=${id}`, {
    method: 'DELETE'
});
}

// Busca endereço principal pelo ID do usuário
export async function getEndereco(id) {
return request(`${API_BASE}/endereco/get/${id}`);
}

// Busca endereço específico pelo ID do endereço
export async function getEnderecoPorId(enderecoId) {
return request(`${API_BASE}/endereco/getById/${enderecoId}`);
}

export async function getAllEnderecos(usuarioId) {
return request(`${API_BASE}/endereco/getAll/${usuarioId}`);
}