const BASE_URL = 'https://pmg-es-2025-2-ti4-3126100-detours.onrender.com:8080/detours/peca';

export async function m_create_peca(response) {
    try {

        /*
            Chaves      ||   Valor Esperado
      
            categoria   ->  (Opcional, String)
            tier        ->  (Opcional, Enum[ENTRADA, INTERMEDIARIO, HIGHEND])
            marca       ->  (Opcional, String)
            modelo      ->  (Opcional, String)
            ano         ->  (Opcional, int)
            descricao   ->  (Opcional, String)
            observacoes ->  (Opcional, String)
        */
        const res = await fetch(`${BASE_URL}/create`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },  
            body: JSON.stringify(response)
        });

        let data = await res.json();
        /*
            Chaves do retorno

            Chave     ||  Valor Entregue

            success   ->  true ou false
            entidade  ->  entidade operada
            message   ->  mensagem da operação
        */           
        return {
            success: data.success,
            message: data.entidade,
            usuario: data.message
        };        

    } catch (err) {
        console.error('Erro -> Create Peça: ', err);
        return {
            success: false,
            message: 'Erro de conexão com o servidor - Create Peça'
        };
    }
}


export async function m_listar_peca() {
    try {

        const res = await fetch(`${BASE_URL}/getAll`, {
            method: 'GET',
            headers: { 'Content-Type': 'application/json' }
        });

        let data = await res.json();
        /*
            Chaves do retorno

            Chave     ||  Valor Entregue

            success   ->  true ou false
            lista     ->  array das entidades operada
            message   ->  mensagem da operação
        */           
        return {
            success: data.success,
            lista: data.lista,
            usuario: data.message
        };        

    } catch (err) {
        console.error('Erro -> Listar Peça: ', err);
        return {
            success: false,
            message: 'Erro de conexão com o servidor - Listar Peça'
        };
    }
}

export async function m_get_peca(id) {
    try {

         /*
            Chaves      ||   Valor Esperado
      
            id          ->  (Obrigatorio, long)
        */
        const res = await fetch(`${BASE_URL}/get/${id}`, {
            method: 'GET',
            headers: { 'Content-Type': 'application/json' }
        });

        let data = await res.json();
        /*
            Chaves do retorno

            Chave     ||  Valor Entregue

            success   ->  true ou false
            entidade  ->  entidade operada
            message   ->  mensagem da operação
        */           
        return {
            success: data.success,
            entidade: data.entidade,
            usuario: data.message
        };        

    } catch (err) {
        console.error('Erro -> Get Peça: ', err);
        return {
            success: false,
            message: 'Erro de conexão com o servidor - Get Peça'
        };
    }
}

export async function m_update_peca(response) {
    try {

        /*
            Chaves      ||   Valor Esperado
      
            id          ->  (Obrigatorio, long)
            categoria   ->  (Opcional, String)
            tier        ->  (Opcional, Enum[ENTRADA, INTERMEDIARIO, HIGHEND])
            marca       ->  (Opcional, String)
            modelo      ->  (Opcional, String)
            ano         ->  (Opcional, int)
            descricao   ->  (Opcional, String)
            observacoes ->  (Opcional, String)
        */
        const res = await fetch(`${BASE_URL}/update`, {
            method: 'PATCH',
            headers: { 'Content-Type': 'application/json' },  
            body: JSON.stringify(response)
        });

        let data = await res.json();
        /*
            Chaves do retorno

            Chave     ||  Valor Entregue

            success   ->  true ou false
            entidade  ->  entidade operada
            message   ->  mensagem da operação
        */           
        return {
            success: data.success,
            entidade: data.entidade,
            usuario: data.message
        };        

    } catch (err) {
        console.error('Erro -> Update Peça: ', err);
        return {
            success: false,
            message: 'Erro de conexão com o servidor - Update Peça'
        };
    }
}

export async function m_delete_peca(id) {
    try {

        /*
            Chaves      ||   Valor Esperado
      
            id          ->  (Obrigatorio, long)
        */
        const res = await fetch(`${BASE_URL}/delete?id=${id}`, {
            method: 'DELETE',
            headers: { 'Content-Type': 'application/json' }
        });

        let data = await res.json();
        /*
            Chaves do retorno

            Chave     ||  Valor Entregue

            success   ->  true ou false
            entidade  ->  entidade operada
            message   ->  mensagem da operação
        */           
        return {
            success: data.success,
            entidade: data.entidade,
            usuario: data.message
        };        

    } catch (err) {
        console.error('Erro -> Delete Peça: ', err);
        return {
            success: false,
            message: 'Erro de conexão com o servidor - Delete Peça'
        };
    }
}