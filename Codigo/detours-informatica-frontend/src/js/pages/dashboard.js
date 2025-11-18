/**
 * ============================================================================
 * ARQUIVO DE LÓGICA DA PÁGINA DO DASHBOARD
 * ============================================================================
 *
 * Este arquivo é responsável por:
 * 1. Importar o `dashboardService`.
 * 2. Chamar o serviço para buscar os dados.
 * 3. Preencher o HTML (KPIs, listas) com os dados recebidos.
 * 4. Chamar as funções de renderização de gráficos (de dashboard-charts.js).
 * 5. Gerar PDF dos KPIs via botão.
 */

import { getDashboardStats } from '../services/dashboardService.js';

// ============================================================================
// FUNÇÕES AUXILIARES
// ============================================================================

/** Formata número como moeda BRL */
function formatarMoeda(value) {
    if (value === null || value === undefined) return "R$ 0,00";
    return value.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
}

/** Formata data YYYY-MM-DD para DD/MM/YYYY */
function formatarData(dateString) {
    if (!dateString) return "N/A";
    const [ano, mes, dia] = dateString.split('T')[0].split('-');
    return `${dia}/${mes}/${ano}`;
}

// ============================================================================
// FUNÇÕES DE PREENCHIMENTO DO DOM
// ============================================================================

function preencherKPIs(stats) {
    console.log('[dashboard] Preenchendo KPIs...', stats);
    document.getElementById('kpiOrcPendentes').textContent = stats.kpiOrcamentosPendentes ?? '0';
    document.getElementById('kpiAguardando').textContent = formatarMoeda(stats.kpiAguardandoPagamento);
    document.getElementById('kpiFaturamento').textContent = formatarMoeda(stats.kpiFaturamentoMes);
    document.getElementById('kpiClientes').textContent = stats.kpiNovosClientesMes ?? '0';
}

function preencherListas(stats) {
    console.log('[dashboard] Preenchendo listas de ação...', stats);
    const listaOrcamentosBody = document.getElementById('listaOrcamentos');
    const listaProntasBody = document.getElementById('listaProntas');

    listaOrcamentosBody.innerHTML = '';
    listaProntasBody.innerHTML = '';

    if (stats.listaNovasSolicitacoes?.length) {
        stats.listaNovasSolicitacoes.forEach(os => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td><a href="gerenciarOrcamentos.html?id=${os.id}">OS #${os.id}</a></td>
                <td>${formatarData(os.dataCriacao)}</td>
            `;
            listaOrcamentosBody.appendChild(tr);
        });
    } else {
        listaOrcamentosBody.innerHTML = '<tr><td colspan="2">Nenhuma nova solicitação.</td></tr>';
    }

    if (stats.listaProntasParaEntrega?.length) {
        stats.listaProntasParaEntrega.forEach(os => {
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td><a href="ordemDeServicoAdmin.html?id=${os.id}">OS #${os.id}</a></td>
                <td>Pronta desde: ${formatarData(os.dataPrevistaEntrega)}</td>
            `;
            listaProntasBody.appendChild(tr);
        });
    } else {
        listaProntasBody.innerHTML = '<tr><td colspan="2">Nenhum item pronto para entrega.</td></tr>';
    }
}

function inicializarGraficos(stats) {
    console.log('[dashboard] Inicializando gráficos...');

    try {
        if (window.criarChartStatus && stats.chartPedidosPorStatus?.length) {
            const dadosStatus = {
                labels: stats.chartPedidosPorStatus.map(item => item[0].replace('_', ' ')),
                data: stats.chartPedidosPorStatus.map(item => item[1])
            };
            window.criarChartStatus(dadosStatus.labels, dadosStatus.data);
            console.log('[dashboard] Gráfico de Status inicializado.');
        } else {
            console.warn('[dashboard] Nenhum dado ou função criarChartStatus() ausente.');
            document.getElementById('chartStatus').parentElement.innerHTML =
                '<p class="aviso-sem-dados">Não há dados de status para exibir.</p>';
        }
    } catch (e) {
        console.error('[dashboard] Erro ao renderizar gráfico de Status:', e);
    }

    try {
        if (window.criarChartServicos && stats.chartServicosPopulares?.length) {
            const dadosServicos = {
                labels: stats.chartServicosPopulares.map(item => item[0]),
                data: stats.chartServicosPopulares.map(item => item[1])
            };
            window.criarChartServicos(dadosServicos.labels, dadosServicos.data);
            console.log('[dashboard] Gráfico de Serviços inicializado.');
        } else {
            console.warn('[dashboard] Nenhum dado ou função criarChartServicos() ausente.');
            document.getElementById('chartServicos').parentElement.innerHTML =
                '<p class="aviso-sem-dados">Não há dados de serviços para exibir.</p>';
        }
    } catch (e) {
        console.error('[dashboard] Erro ao renderizar gráfico de Serviços:', e);
    }

    const containerFaturamento = document.getElementById('chartFaturamento')?.parentElement;
    if (containerFaturamento) {
        containerFaturamento.innerHTML = '<p class="aviso-sem-dados">Gráfico de faturamento não implementado.</p>';
    }
}

// ============================================================================
// FUNÇÃO PRINCIPAL DE INICIALIZAÇÃO
// ============================================================================

export async function inicializarPaginaDashboard() {
    console.log('[dashboard] Inicializando página do Dashboard...');
    document.querySelectorAll('.cards-kpi .card h3').forEach(h3 => h3.textContent = '...');

    try {
        const stats = await getDashboardStats();
        console.log('[dashboard] Dados recebidos:', stats);

        preencherKPIs(stats);
        preencherListas(stats);

        setTimeout(() => inicializarGraficos(stats), 100);
    } catch (error) {
        console.error('[dashboard] Erro fatal ao carregar o dashboard:', error);
        document.querySelectorAll('.cards-kpi .card h3').forEach(h3 => h3.textContent = 'Erro!');
        alert(`Falha ao carregar os dados do dashboard: ${error.message}`);
    }
}

// ============================================================================
// GERAÇÃO DE PDF DOS KPIs
// ============================================================================

function gerarPdfKPIs() {
    console.log('[PDF] Clique detectado no botão "Baixar PDF".');

    try {
        const html2pdfGlobal = window.html2pdf || html2pdf;
        if (!html2pdfGlobal) {
            console.error('[PDF] ERRO: Biblioteca html2pdf.js não carregada.');
            alert('Erro: biblioteca html2pdf.js não foi carregada.');
            return;
        }

        // Define o elemento que será "fotografado"
        // Pode ser document.body, ou um container mais específico do dashboard.
        const elementoParaPdf = document.querySelector('#dashboardContainer') || document.body;

        console.log('[PDF] Iniciando captura da página completa...');

        // Define as opções do PDF
        const agora = new Date();
        const opcoes = {
            margin: 0,
            filename: `Dashboard_Detours_${agora.toISOString().split('T')[0]}.pdf`,
            image: { type: 'jpeg', quality: 0.98 },
            html2canvas: {
                scale: 2,
                useCORS: true, // permite carregar imagens externas
                logging: false,
                windowWidth: document.documentElement.scrollWidth,
                windowHeight: document.documentElement.scrollHeight
            },
            jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait' }
        };

        // Mostra mensagem de carregamento opcional
        const aviso = document.createElement('div');
        aviso.textContent = '🧩 Gerando PDF, aguarde...';
        aviso.style.position = 'fixed';
        aviso.style.top = '20px';
        aviso.style.right = '20px';
        aviso.style.background = '#000a';
        aviso.style.color = '#fff';
        aviso.style.padding = '10px 20px';
        aviso.style.borderRadius = '10px';
        aviso.style.zIndex = '9999';
        document.body.appendChild(aviso);

        // Gera o PDF como um print da tela
        html2pdfGlobal().set(opcoes).from(elementoParaPdf).save()
            .then(() => {
                console.log('[PDF] ✅ PDF gerado e baixado com sucesso!');
                aviso.remove();
            })
            .catch(err => {
                console.error('[PDF] ❌ Erro ao gerar PDF:', err);
                aviso.remove();
                alert('Erro ao gerar o PDF. Verifique o console para detalhes.');
            });

    } catch (erro) {
        console.error('[PDF] Exceção capturada:', erro);
        alert('Erro ao gerar o PDF: ' + erro.message);
    }
}


// ============================================================================
// EVENTO DO BOTÃO "BAIXAR PDF"
// ============================================================================

window.addEventListener('load', () => {
    console.log('[PDF] Janela carregada, tentando vincular evento ao botão...');
    const btnPdf = document.getElementById('downloadPdfBtn');

    if (btnPdf) {
        console.log('[PDF] Botão encontrado! Adicionando listener...');
        btnPdf.addEventListener('click', gerarPdfKPIs);
    } else {
        console.error('[PDF] Botão com ID "downloadPdfBtn" não encontrado no DOM.');
    }
});
