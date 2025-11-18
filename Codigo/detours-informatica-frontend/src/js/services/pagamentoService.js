const ApiService = {
// ==================================================
// PAGAMENTOS
// ==================================================

/**
 * Processa pagamento com cartão
 * @param {Object} dadosPagamento - Dados do pagamento
 * @returns {Object} Resposta da API
 * @throws {Error} Falha ao processar pagamento
 */
processarPagamentoCartao: async (dadosPagamento) => {
    try {
        // Validação reforçada para débito
        if (dadosPagamento.metodoPagamento === 'debit_card') {
            const bandeirasPermitidas = ['visa', 'master', 'elo'];
            if (!bandeirasPermitidas.includes(dadosPagamento.bandeira)) {
                throw new Error(`Bandeira ${dadosPagamento.bandeira} não é aceita para débito. Use: ${bandeirasPermitidas.join(', ')}`);
            }

            if (dadosPagamento.parcelas > 1) {
                throw new Error('Pagamento com débito não pode ser parcelado');
            }
        }

        console.log("Dados enviados:", dadosPagamento);
        const resposta = await fetch('https://pmg-es-2025-2-ti4-3126100-detours.onrender.com/detours/pagamento/cartao', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify(dadosPagamento)
        });

        if (!resposta.ok) {
            // Tenta extrair o máximo de detalhe possível do backend
            let detalhe = 'Erro ao processar pagamento';
            try {
                const texto = await resposta.text();
                if (texto) {
                    try {
                        const erroJson = JSON.parse(texto);
                        detalhe = erroJson.detalhes || erroJson.erro || erroJson.mensagem || texto;
                    } catch {
                        detalhe = texto;
                    }
                }
            } catch {}
            throw new Error(detalhe);
        }

        return await resposta.json();
    } catch (error) {
        console.error('Erro ao processar pagamento:', error);
        throw error;
    }
},

    /**
     * Realiza pagamento via PIX
     * @param {Object} dadosPix - Dados do pagamento PIX
     * @returns {Object} Dados do pagamento PIX
     * @throws {Error} Falha ao processar pagamento PIX
     */
    pagarComPix: async (dadosPix) => {
    try {
        const resposta = await fetch("https://pmg-es-2025-2-ti4-3126100-detours.onrender.com/detours/pagamento/pix", {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify(dadosPix)
        });

        if (!resposta.ok) {
            const erro = await resposta.json();
            throw new Error(erro.mensagem || "Erro ao processar pagamento PIX");
        }

        return await resposta.json();
    } catch (error) {
        console.error("Erro no pagamento PIX:", error);
        throw error;
    }
}
};

export default ApiService;