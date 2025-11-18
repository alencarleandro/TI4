import { formatarStatusParaExibicao } from '../utils/formatters.js';
import {
    listarOSUsuario,
    buscarOSPorId,
    aceitarOrcamento,
    cancelarOrcamento
} from '../services/ordemDeServicoService.js';
import { gerarPDFOrcamento } from '../utils/pdfGenerator.js';

// ========== MAPEAMENTO DE ELEMENTOS DO DOM ==========
const tableBody = document.getElementById('orcamentosTableBody');
const modal = document.getElementById('orcamentoModal');
const closeModalBtn = document.getElementById('closeModalBtn');

// Elementos do Modal
const modalCodigoTitulo = document.getElementById('modalCodigoTitulo');
const modalStatus = document.getElementById('modalStatus');
const modalDataPrevista = document.getElementById('modalDataPrevista');
const modalObservacoesAdmin = document.getElementById('modalObservacoesAdmin');
const modalItensLista = document.getElementById('modalItensLista');
const modalValorTotal = document.getElementById('modalValorTotal');
const btnRecusarProposta = document.getElementById('btnRecusarProposta');
const btnAceitarProposta = document.getElementById('btnAceitarProposta');
const btnGerarPDF = document.getElementById('btnGerarPDF');

// ========== ESTADO DA APLICAÇÃO ==========
let orcamentoSelecionadoId = null;

// ========== FUNÇÕES AUXILIARES ==========
function formatarData(dataString) {
    if (!dataString) return 'A definir';
    const data = new Date(dataString);
    return data.toLocaleDateString('pt-BR', { timeZone: 'UTC' });
}

function formatarDinheiro(valor) {
    if (valor === null || valor === undefined) return 'Aguardando...';
    const valorNumerico = typeof valor === 'object' ? valor.valor : valor;
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(valorNumerico);
}

function criarBadgeStatus(status) {
    if (!status) return '';
    const statusLower = status.toLowerCase().replace('_', '-');
    const statusFormatado = formatarStatusParaExibicao(status); 

    return `<span class="status-badge status-${statusLower}">${statusFormatado}</span>`;
}

// ========== LÓGICA DA PÁGINA ==========

function renderizarTabela(orcamentos) {
    tableBody.innerHTML = '';
    if (orcamentos.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="5">Nenhum orçamento aguardando sua aprovação no momento.</td></tr>';
        return;
    }
    orcamentos.forEach(orcamento => {
        const tr = document.createElement('tr');
        const nomeServico = (orcamento.itensDeServico && orcamento.itensDeServico.length > 0) ? orcamento.itensDeServico[0].servico.nome : 'Serviço Personalizado';
        tr.innerHTML = `
            <td>#${orcamento.id}</td>
            <td>${nomeServico}</td>
            <td>${formatarData(orcamento.dataCriacao)}</td>
            <td>${criarBadgeStatus(orcamento.status)}</td>
            <td>
                <button class="btn btn-primary btn-sm btn-proposta" data-id="${orcamento.id}">
                    ${orcamento.status === 'NOVA' ? 'Ver Solicitação' : 'Ver Proposta'}
                </button>
            </td>
        `;
        tableBody.appendChild(tr);
    });
    document.querySelectorAll('.btn-proposta').forEach(btn => {
        btn.addEventListener('click', () => handleVerPropostaClick(btn.dataset.id));
    });
}


async function handleVerPropostaClick(id) {
    orcamentoSelecionadoId = id;
    abrirModal();
    try {
        const resposta = await buscarOSPorId(id);
        const orcamento = resposta.entidade;

        modalCodigoTitulo.textContent = `Proposta Orçamento #${orcamento.id}`;

        // === CORREÇÃO APLICADA AQUI ===
        if (modalStatus) { // Verifica se a variável ainda aponta para um elemento válido
            // 1. Define a classe base e remove quaisquer classes de status antigas
            modalStatus.className = 'status-badge';

            // 2. Adiciona a classe CSS específica para o status atual
            if (orcamento.status) { // Garante que status não seja nulo/undefined
                const statusLower = orcamento.status.toLowerCase().replace('_', '-');
                modalStatus.classList.add(`status-${statusLower}`);
                // 3. Atualiza o texto DENTRO do span
                modalStatus.textContent = orcamento.status.replace('_', ' ');
            } else {
                modalStatus.textContent = '-'; // Texto padrão se o status for inválido
            }
        }
        // === FIM DA CORREÇÃO ===

        modalDataPrevista.textContent = formatarData(orcamento.dataPrevistaEntrega);
        modalObservacoesAdmin.textContent = orcamento.observacoesAdmin || 'Nenhuma observação do técnico.';
        modalValorTotal.textContent = formatarDinheiro(orcamento.valorOrcamento);

        modalItensLista.innerHTML = '';
        orcamento.itensDeServico.forEach(item => {
            const li = document.createElement('li');
            li.innerHTML = `<span class="item-nome">${item.servico.nome} (Qtd: ${item.quantidade})</span>`;
            modalItensLista.appendChild(li);
        });

        // Controla a visibilidade dos botões Aceitar/Recusar
        if (orcamento.status === 'EM_ANALISE') {
            btnAceitarProposta.style.display = 'inline-flex';
            btnRecusarProposta.style.display = 'inline-flex';
        } else {
            btnAceitarProposta.style.display = 'none';
            btnRecusarProposta.style.display = 'none';
        }

    } catch (error) {
        console.error("Erro ao carregar detalhes da proposta:", error);
        alert("Erro ao carregar detalhes da proposta.");
        fecharModal(); // Fecha o modal se ocorrer erro ao carregar dados
    }
}

// ================================================================
// FUNÇÃO CORRIGIDA PARA O NOVO FLUXO DE PAGAMENTO
// ================================================================
async function handleAceitarClick() {
    if (!confirm("Confirmar a contratação do serviço? Você será redirecionado para o carrinho para finalizar o pagamento.")) return;

    try {
        await aceitarOrcamento(orcamentoSelecionadoId);
        alert("Proposta aceita! Redirecionando para o carrinho de compras...");
        
        // Redireciona o usuário para a página do carrinho
        window.location.href = 'carrinhoClientes.html';

    } catch (error) {
        alert("Erro ao aceitar o orçamento. Tente novamente.");
        console.error(error);
    }
}
// ================================================================

async function handleRecusarClick() {
    if (!confirm("Tem certeza que deseja recusar esta proposta de orçamento?")) return;

    try {
        const usuarioId = localStorage.getItem('usuarioId');
        await cancelarOrcamento(orcamentoSelecionadoId, { 
            motivo: 'Recusado pelo cliente',
            usuarioId: usuarioId
        });
        alert("Proposta recusada com sucesso.");
        fecharModal();
        carregarOrcamentos(usuarioId);
    } catch (error) {
        alert("Erro ao recusar a proposta.");
        console.error(error);
    }
}

function abrirModal() { modal.classList.add('show'); }
function fecharModal() { modal.classList.remove('show'); orcamentoSelecionadoId = null; }

async function carregarOrcamentos(usuarioId) {
    try {
        const resposta = await listarOSUsuario(usuarioId);
        // Filtra para mostrar apenas OS que AINDA SÃO orçamentos
        const orcamentosAtivos = (resposta.lista || []).filter(os => os.isOrcamento);
        renderizarTabela(orcamentosAtivos);
    } catch (error) {
        console.error("Erro ao carregar orçamentos:", error);
        tableBody.innerHTML = '<tr><td colspan="5">Não foi possível carregar seus orçamentos.</td></tr>';
    }
}

// Esta é a função que será chamada pelo main.js
export function inicializarPaginaOrcamentos() {
    const usuarioId = localStorage.getItem('usuarioId');
    if (!usuarioId) {
        alert("Você precisa estar logado para ver seus orçamentos.");
        window.location.href = 'login.html';
        return;
    }

    closeModalBtn.addEventListener('click', fecharModal);
    modal.addEventListener('click', (e) => { if (e.target === modal) fecharModal(); });
    btnAceitarProposta.addEventListener('click', handleAceitarClick);
    btnRecusarProposta.addEventListener('click', handleRecusarClick);
    
    if (btnGerarPDF) {
        btnGerarPDF.addEventListener('click', async () => {
            if (!orcamentoSelecionadoId) {
                alert('Por favor, selecione um orçamento primeiro.');
                return;
            }
            try {
                const resposta = await buscarOSPorId(orcamentoSelecionadoId);
                const orcamento = resposta.entidade;
                await gerarPDFOrcamento(orcamento);
            } catch (error) {
                console.error('Erro ao gerar PDF:', error);
                alert('Erro ao gerar PDF. Tente novamente.');
            }
        });
    }

    carregarOrcamentos(usuarioId);
}