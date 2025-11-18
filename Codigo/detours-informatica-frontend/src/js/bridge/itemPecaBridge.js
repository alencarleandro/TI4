const BASE_URL = 'https://pmg-es-2025-2-ti4-3126100-detours.onrender.com:8080/detours/itemDePeca';

export async function m_create_itemPeca(response) {
    try {

        /*
            Chaves      ||   Valor Esperado
      
            peca        ->  (Opcional, int -> id da peça)
            os          ->  (Opcional, int -> id do os)
            valor       ->  (Opcional, float)
            quantidade  ->  (Opcional, int)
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
        console.error('Erro -> Create ItemPeça: ', err);
        return {
            success: false,
            message: 'Erro de conexão com o servidor - Create ItemPeça'
        };
    }
}


export async function m_listar_itemPeca() {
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
        console.error('Erro -> Listar ItemPeça: ', err);
        return {
            success: false,
            message: 'Erro de conexão com o servidor - Listar ItemPeça'
        };
    }
}

export async function m_get_itemPeca(id) {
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
        console.error('Erro -> Get ItemPeça: ', err);
        return {
            success: false,
            message: 'Erro de conexão com o servidor - Get ItemPeça'
        };
    }
}

export async function m_update_itemPeca(response) {
    try {

        /*
            Chaves      ||   Valor Esperado
      
            id          ->  (Obrigatorio, long)
            peca        ->  (Opcional, int -> id da peça)
            os          ->  (Opcional, int -> id do os)
            valor       ->  (Opcional, float)
            quantidade  ->  (Opcional, int)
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
        console.error('Erro -> Update ItemPeça: ', err);
        return {
            success: false,
            message: 'Erro de conexão com o servidor - Update ItemPeça'
        };
    }
}

export async function m_delete_itemPeca(id) {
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
        console.error('Erro -> Delete ItemPeça: ', err);
        return {
            success: false,
            message: 'Erro de conexão com o servidor - Delete ItemPeça'
        };
    }
}