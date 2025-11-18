const BASE_URL = 'https://pmg-es-2025-2-ti4-3126100-detours.onrender.com:8080/detours/itemDeServico';

export async function m_create_itemServico(response) {
    try {

        /*
            Chaves      ||   Valor Esperado
      
            quantidade  ->  (Opcional, int)
            servico     ->  (Opcional, int -> id do servico)
            os          ->  (Opcional, int -> id da os)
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
        console.error('Erro -> Create Serviço: ', err);
        return {
            success: false,
            message: 'Erro de conexão com o servidor - Create Serviço'
        };
    }
}


export async function m_listar_itemServico() {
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
        console.error('Erro -> Listar Serviço: ', err);
        return {
            success: false,
            message: 'Erro de conexão com o servidor - Listar Serviço'
        };
    }
}

export async function m_get_itemServico(id) {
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
        console.error('Erro -> Get Serviço: ', err);
        return {
            success: false,
            message: 'Erro de conexão com o servidor - Get Serviço'
        };
    }
}

export async function m_update_itemServico(response) {
    try {

        /*
            Chaves      ||   Valor Esperado
      
            id          ->  (Obrigatorio, long)
            quantidade  ->  (Opcional, int)
            servico     ->  (Opcional, int -> id do servico)
            os          ->  (Opcional, int -> id da os)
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
        console.error('Erro -> Update Serviço: ', err);
        return {
            success: false,
            message: 'Erro de conexão com o servidor - Update Serviço'
        };
    }
}

export async function m_delete_itemServico(id) {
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
        console.error('Erro -> Delete Serviço: ', err);
        return {
            success: false,
            message: 'Erro de conexão com o servidor - Delete Serviço'
        };
    }
}