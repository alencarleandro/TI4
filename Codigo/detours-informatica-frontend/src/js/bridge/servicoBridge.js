const BASE_URL = 'https://pmg-es-2025-2-ti4-3126100-detours.onrender.com:8080/detours/servico';

export async function m_create_servico(response) {
    try {

        /*
            Chaves      ||   Valor Esperado
      
            nome              ->  (Opcional, String)
            valorServico      ->  (Opcional, float)
            valorDeducoes     ->  (Opcional, float)
            valorDescontos    ->  (Opcional, float)
            codigoServico     ->  (Opcional, String)
            cnae              ->  (Opcional, String)
            aliquotaISS       ->  (Opcional, float)
            issRetido         ->  (Opcional, boolean)
            responsavelIss    ->  (Opcional, String)
            naturezaOperacao  ->  (Opcional, String)
            unidade           ->  (Opcional, String)
            descricao         ->  (Opcional, String)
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


export async function m_listar_servico() {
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

export async function m_get_servico(id) {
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

export async function m_update_servico(response) {
    try {

        /*
            Chaves      ||   Valor Esperado
      
            id                ->  (Obrigatorio, long)
            nome              ->  (Opcional, String)
            valorServico      ->  (Opcional, float)
            valorDeducoes     ->  (Opcional, float)
            valorDescontos    ->  (Opcional, float)
            codigoServico     ->  (Opcional, String)
            cnae              ->  (Opcional, String)
            aliquotaISS       ->  (Opcional, float)
            issRetido         ->  (Opcional, boolean)
            responsavelIss    ->  (Opcional, String)
            naturezaOperacao  ->  (Opcional, String)
            unidade           ->  (Opcional, String)
            descricao         ->  (Opcional, String)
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

export async function m_delete_servico(id) {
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