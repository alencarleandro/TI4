/**
 * ============================================================================
 * ARQUIVO DE SERVIÇO (REQUISIÇÕES) DO DASHBOARD
 * ============================================================================
 *
 * Este arquivo é responsável por fazer a chamada de rede (fetch)
 * para o endpoint do backend que fornece os dados do dashboard.
 *
 * Ele não sabe sobre HTML, IDs ou gráficos. Ele apenas busca os dados.
 */

// NOVO
const API_BASE_URL = 'https://pmg-es-2025-2-ti4-3126100-detours.onrender.com/detours'; // Caminho absoluto
/**
 * Busca todas as estatísticas do dashboard do backend.
 * @returns {Promise<object>} Uma promessa que resolve com o objeto 'stats'.
 * @throws {Error} Se a requisição falhar ou a resposta não for OK.
 */
export async function getDashboardStats() {
    console.log('[dashboardService] Buscando dados do dashboard...');

    try {
        const response = await fetch(`${API_BASE_URL}/dashboard/stats`, {
            method: 'GET',
            headers: {
                'Content-Type': 'application/json',
                // NOTA: Adicione headers de autorização (ex: Bearer token) se necessário
                // 'Authorization': 'Bearer ' + seuTokenAqui
            }
        });

        if (!response.ok) {
            // Tenta ler a mensagem de erro do backend
            const erroData = await response.json().catch(() => null);
            const errorMsg = erroData?.message || `Erro HTTP: ${response.status} ${response.statusText}`;
            console.error('[dashboardService] Falha ao buscar dados:', errorMsg);
            throw new Error(errorMsg);
        }

        const data = await response.json();

        if (data && data.success && data.stats) {
            console.log('[dashboardService] Dados recebidos com sucesso:', data.stats);
            return data.stats; // Retorna apenas o objeto 'stats'
        } else {
            console.error('[dashboardService] Resposta da API em formato inesperado:', data);
            throw new Error('Formato de resposta inesperado da API.');
        }

    } catch (error) {
        console.error('[dashboardService] Erro na requisição fetch:', error);
        // Re-lança o erro para que a camada de lógica (dashboard.js) possa tratá-lo
        throw error;
    }
}