import { formatarStatusParaExibicao } from '../utils/formatters.js';
import {
    listarOSUsuario,
    buscarOSPorId
} from '../services/ordemDeServicoService.js';
import { gerarPDFPedido } from '../utils/pdfGenerator.js';

// ========== MAPEAMENTO DE ELEMENTOS DO DOM ==========
const tableBody = document.getElementById('pedidosTableBody');

// Elementos do Modal
const modal = document.getElementById('pedidoModal');
const modalCodigoTitulo = document.getElementById('modalCodigoTitulo');
const modalStatusPedido = document.getElementById('modalStatusPedido');
const modalDataPrevista = document.getElementById('modalDataPrevista');
const modalObservacoesAdmin = document.getElementById('modalObservacoesAdmin');
const modalItensListaPedido = document.getElementById('modalItensListaPedido');
const modalValorTotalPedido = document.getElementById('modalValorTotalPedido');
const closeModalBtns = document.querySelectorAll('.modal-close, #footerCloseModalBtn'); // Pega todos os botões de fechar
const btnGerarPDF = document.getElementById('btnGerarPDF');

// ========== ESTADO DA APLICAÇÃO ==========
let meusPedidos = [];
let pedidoSelecionadoId = null;


// ========== FUNÇÕES AUXILIARES ==========

function formatarData(dataString) {
    if (!dataString) return 'A definir';
    const data = new Date(dataString);
    return data.toLocaleDateString('pt-BR', { timeZone: 'UTC' });
}

function formatarDinheiro(valor) {
    if (valor === null || valor === undefined) return 'R$ 0,00';
    // A classe Dinheiro do backend provavelmente retorna { valor: XXX, moeda: 'BRL' }
    const valorNumerico = typeof valor === 'object' ? valor.valor : valor;
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(valorNumerico);
}

function criarBadgeStatus(status) {
    if (!status) return '';
    const statusLower = status.toLowerCase().replace('_', '-');
    const statusFormatado = formatarStatusParaExibicao(status); 

    return `<span class="status-badge status-${statusLower}">${statusFormatado}</span>`;
}


// ========== RENDERIZAÇÃO DA TABELA ==========

function renderizarTabela(pedidos) {
    tableBody.innerHTML = '';

    if (pedidos.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="5">Você ainda não tem nenhum pedido em andamento.</td></tr>';
        return;
    }

    pedidos.forEach(pedido => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>#${pedido.id}</td>
            <td>${formatarData(pedido.dataCriacao)}</td>
            <td>${formatarDinheiro(pedido.valorOrcamento)}</td>
            <td>${criarBadgeStatus(pedido.status)}</td>
            <td>
                <button class="btn btn-primary btn-sm btn-detalhes" data-id="${pedido.id}">Ver Detalhes</button>
            </td>
        `;
        tableBody.appendChild(tr);
    });

    // Adiciona os event listeners aos novos botões "Ver Detalhes"
    document.querySelectorAll('.btn-detalhes').forEach(btn => {
        btn.addEventListener('click', () => handleVerDetalhesClick(btn.dataset.id));
    });
}


// ========== MANIPULADORES DE EVENTOS (HANDLERS) ==========

async function handleVerDetalhesClick(id) {
    pedidoSelecionadoId = id;
    abrirModal();

    try {
        const resposta = await buscarOSPorId(id);
        const pedido = resposta.entidade;

        if (!pedido) throw new Error("Pedido não encontrado.");

        // Preenche o modal com os dados detalhados
        modalCodigoTitulo.textContent = `Detalhes do Pedido #${pedido.id}`;
        modalStatusPedido.outerHTML = criarBadgeStatus(pedido.status); // Substitui o span inteiro
        modalDataPrevista.textContent = formatarData(pedido.dataPrevistaEntrega);
        modalObservacoesAdmin.textContent = pedido.observacoesAdmin || 'Nenhuma observação do técnico.';
        modalValorTotalPedido.textContent = formatarDinheiro(pedido.valorOrcamento);

        // Limpa e preenche a lista de itens
        modalItensListaPedido.innerHTML = '';
        pedido.itensDeServico.forEach(item => {
            const li = document.createElement('li');
            li.innerHTML = `<span class="item-nome">${item.servico.nome} (Qtd: ${item.quantidade})</span>`;
            modalItensListaPedido.appendChild(li);
        });
        pedido.itensDePeca.forEach(item => {
            const li = document.createElement('li');
            li.innerHTML = `<span class="item-nome">${item.peca.nome} (Qtd: ${item.quantidade})</span> <span class="item-valor">${formatarDinheiro(item.valor)}</span>`;
            modalItensListaPedido.appendChild(li);
        });

    } catch (error) {
        console.error("Erro ao buscar detalhes do pedido:", error);
        alert("Não foi possível carregar os detalhes do pedido.");
        fecharModal();
    }
}


// ========== CONTROLE DO MODAL ==========
function abrirModal() {
    modal.classList.add('show');
}

function fecharModal() {
    modal.classList.remove('show');
    pedidoSelecionadoId = null;
}


// ========== FUNÇÃO PRINCIPAL E INICIALIZAÇÃO ==========

async function carregarPedidos(usuarioId) {
    try {
        const resposta = await listarOSUsuario(usuarioId);
        // Filtra a lista para mostrar apenas OS que NÃO são mais orçamentos
        const pedidosEmAndamento = (resposta.lista || []).filter(os => !os.isOrcamento);
        meusPedidos = pedidosEmAndamento;
        renderizarTabela(meusPedidos);
    } catch (error) {
        console.error("Erro ao carregar pedidos:", error);
        tableBody.innerHTML = '<tr><td colspan="5">Falha ao carregar seus pedidos. Tente novamente mais tarde.</td></tr>';
    }
}

// Esta é a função que será chamada pelo main.js
export function inicializarPaginaPedidos() {
    const usuarioId = localStorage.getItem('usuarioId');

    if (!usuarioId) {
        alert("Você precisa estar logado para ver seus pedidos.");
        window.location.href = 'login.html';
        return;
    }

    // Adiciona eventos aos botões de fechar do modal
    closeModalBtns.forEach(btn => btn.addEventListener('click', fecharModal));
    modal.addEventListener('click', (e) => {
        if (e.target === modal) fecharModal();
    });
    
    if (btnGerarPDF) {
        btnGerarPDF.addEventListener('click', async () => {
            if (!pedidoSelecionadoId) {
                alert('Por favor, selecione um pedido primeiro.');
                return;
            }
            try {
                const resposta = await buscarOSPorId(pedidoSelecionadoId);
                const pedido = resposta.entidade;
                await gerarPDFPedido(pedido);
            } catch (error) {
                console.error('Erro ao gerar PDF:', error);
                alert('Erro ao gerar PDF. Tente novamente.');
            }
        });
    }

    carregarPedidos(usuarioId);
}