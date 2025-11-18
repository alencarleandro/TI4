import { formatarStatusParaExibicao } from '../utils/formatters.js';
import {
    listarTodasOS,
    buscarOSPorId,
    atualizarOS,
    finalizarPagamento
} from '../services/ordemDeServicoService.js';
import { gerarPDFOrdemServico } from '../utils/pdfGenerator.js';

// ========== MAPEAMENTO DE ELEMENTOS DO DOM ==========
const tableBody = document.getElementById('osAdminTableBody');
const searchInput = document.getElementById('searchInput');
const filterButtons = document.querySelectorAll('.filter-container .btn');

// Elementos do Modal
const modal = document.getElementById('osDetailModal');
const modalTitle = document.getElementById('modalTitle');
const closeModalBtn = document.getElementById('closeModal');
const modalClienteNome = document.getElementById('modalClienteNome');
const modalServicoNome = document.getElementById('modalServicoNome');
const modalValor = document.getElementById('modalValor');
const modalUpdateStatus = document.getElementById('modalUpdateStatus');
const modalUpdateDataPrevista = document.getElementById('modalUpdateDataPrevista');
const btnConfirmarPagamento = document.getElementById('btnConfirmarPagamento');
const btnSalvarAlteracoes = document.getElementById('btnSalvarAlteracoes');
const btnGerarPDF = document.getElementById('btnGerarPDF');

const loadingOverlay = document.getElementById("loadingOverlay");

// ========== ESTADO DA APLICAÇÃO ==========
let todasAsOrdens = [];
let osSelecionadaId = null;

// ====================== LOADING ======================
function mostrarLoading() {
  if (loadingOverlay) loadingOverlay.style.display = "flex";
}

function esconderLoading() {
  if (loadingOverlay) loadingOverlay.style.display = "none";
}

// ========== FUNÇÕES AUXILIARES ==========

function formatarData(dataString) {
    if (!dataString) return 'A definir';
    const data = new Date(dataString);
    return data.toLocaleDateString('pt-BR', { timeZone: 'UTC' });
}

function formatarDinheiro(valor) {
    if (valor === null || valor === undefined) return 'N/A';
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

function renderizarTabela(ordens) {
    tableBody.innerHTML = '';
    if (ordens.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="6">Nenhuma Ordem de Serviço encontrada para este filtro.</td></tr>';
        return;
    }
    ordens.forEach(os => {
        const tr = document.createElement('tr');
        const nomeCliente = os.usuario ? os.usuario.nome : 'N/A';
        const nomeServico = (os.itensDeServico && os.itensDeServico.length > 0) ? os.itensDeServico[0].servico.nome : 'N/A';
        tr.innerHTML = `
            <td>#${os.id}</td>
            <td>${nomeCliente}</td>
            <td>${nomeServico}</td>
            <td>${formatarData(os.dataPrevistaEntrega)}</td>
            <td>${criarBadgeStatus(os.status)}</td>
            <td>
                <button class="btn btn-primary btn-sm btn-gerenciar" data-id="${os.id}">Gerenciar</button>
            </td>
        `;
        tableBody.appendChild(tr);
    });

    document.querySelectorAll('.btn-gerenciar').forEach(btn => {
        btn.addEventListener('click', () => handleGerenciarClick(btn.dataset.id));
    });
}

async function handleGerenciarClick(id) {
    osSelecionadaId = id;
    abrirModal();
    mostrarLoading();

    try {
        const resposta = await buscarOSPorId(id);
        const os = resposta.entidade;

        modalTitle.textContent = `Detalhes da OS #${os.id}`;
        modalClienteNome.textContent = os.usuario.nome;
        modalServicoNome.textContent = (os.itensDeServico && os.itensDeServico.length > 0) ? os.itensDeServico[0].servico.nome : 'N/A';
        modalValor.textContent = formatarDinheiro(os.valorOrcamento);
        
        modalUpdateStatus.value = os.status;
        modalUpdateDataPrevista.value = os.dataPrevistaEntrega ? new Date(os.dataPrevistaEntrega).toISOString().split('T')[0] : '';

        const aguardandoPagamentoOption = modalUpdateStatus.querySelector('option[value="AGUARDANDO_PAGAMENTO"]');
        aguardandoPagamentoOption.disabled = (os.status !== 'AGUARDANDO_PAGAMENTO');
        
        if (os.status === 'AGUARDANDO_PAGAMENTO') {
            btnConfirmarPagamento.style.display = 'inline-flex';
            modalUpdateStatus.disabled = true;
        } else {
            btnConfirmarPagamento.style.display = 'none';
            modalUpdateStatus.disabled = false;
        }

    } catch (error) {
        console.error("Erro ao buscar detalhes da OS:", error);
        alert("Não foi possível carregar os detalhes da OS.");
        fecharModal();
    } finally {
        esconderLoading();
    }
}

function handleFiltroClick(filtro) {
    const ordensFiltradas = todasAsOrdens.filter(os => os.status === filtro);
    renderizarTabela(ordensFiltradas);
}

async function handleConfirmarPagamento() {
    if (!confirm(`Confirmar o pagamento para a OS #${osSelecionadaId}? O status será alterado para "Em Execução".`)) return;

    mostrarLoading();

    try {
        await finalizarPagamento(osSelecionadaId);
        alert("Pagamento confirmado com sucesso!");
        fecharModal();
        carregarOrdens();
    } catch (error) {
        console.error("Erro ao confirmar pagamento:", error);
        alert("Falha ao confirmar o pagamento.");
    } finally {
        esconderLoading();
    }
}

async function handleSalvarAlteracoes() {
    const dadosParaAtualizar = {
        id: Number(osSelecionadaId), // GARANTIR que seja enviado como NÚMERO
        status: modalUpdateStatus.value,
        dataPrevistaEntrega: modalUpdateDataPrevista.value || null
    };

    mostrarLoading();

    try {
        await atualizarOS(dadosParaAtualizar);
        alert("Ordem de Serviço atualizada com sucesso!");
        fecharModal();
        carregarOrdens();
    } catch (error) {
        console.error("Erro ao salvar alterações:", error);
        alert("Falha ao salvar as alterações.");
    } finally {
        esconderLoading();
    }
}

function abrirModal() { modal.classList.add('show'); }
function fecharModal() { modal.classList.remove('show'); osSelecionadaId = null; }

async function carregarOrdens() {
    mostrarLoading();
    try {
        const resposta = await listarTodasOS();
        todasAsOrdens = (resposta.lista || []).filter(os => !os.isOrcamento);
        const filtroAtivo = document.querySelector('.filter-container .btn.active').dataset.filter;
        handleFiltroClick(filtroAtivo);
    } catch (error) {
        console.error("Erro ao carregar Ordens de Serviço:", error);
        tableBody.innerHTML = '<tr><td colspan="6">Falha ao carregar os dados.</td></tr>';
    } finally {
        esconderLoading();
    }
}

// Função a ser chamada pelo main.js
export function inicializarPaginaAdminOS() {
    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            filterButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            handleFiltroClick(btn.dataset.filter);
        });
    });
    searchInput.addEventListener('keyup', (e) => {
        const termo = e.target.value.toLowerCase().trim();
        const ordensFiltradas = todasAsOrdens.filter(os => 
            os.id.toString().includes(termo) ||
            (os.usuario && os.usuario.nome.toLowerCase().includes(termo))
        );
        renderizarTabela(ordensFiltradas);
        filterButtons.forEach(b => b.classList.remove('active'));
    });
    closeModal.addEventListener('click', fecharModal);
    modal.addEventListener('click', (e) => { if (e.target === modal) fecharModal(); });
    btnConfirmarPagamento.addEventListener('click', handleConfirmarPagamento);
    btnSalvarAlteracoes.addEventListener('click', handleSalvarAlteracoes);
    
    if (btnGerarPDF) {
        btnGerarPDF.addEventListener('click', async () => {
            if (!osSelecionadaId) {
                alert('Por favor, selecione uma OS primeiro.');
                return;
            }
            try {
                const resposta = await buscarOSPorId(osSelecionadaId);
                const os = resposta.entidade;
                await gerarPDFOrdemServico(os);
            } catch (error) {
                console.error('Erro ao gerar PDF:', error);
                alert('Erro ao gerar PDF. Tente novamente.');
            }
        });
    }
    
    carregarOrdens();
}