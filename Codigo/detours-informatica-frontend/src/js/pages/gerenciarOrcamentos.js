// ../src/js/pages/gerenciarOrcamentos.js
import { formatarStatusParaExibicao } from '../utils/formatters.js';
import {
    listarTodasOS,
    buscarOSPorId,
    aprovarOrcamento,
    recusarOrcamento
} from '../services/ordemDeServicoService.js';
import { gerarPDFOrdemServico } from '../utils/pdfGenerator.js';

// ========== MAPEAMENTO DE ELEMENTOS DO DOM ==========
const tableBody = document.getElementById('adminOrcamentosTableBody');
const searchInput = document.getElementById('searchInput');
const filterButtons = document.querySelectorAll('.filter-container .btn');

// Elementos do Modal
const modal = document.getElementById('orcamentoModal');
const modalTitle = document.getElementById('modalTitle');
const closeModalBtn = document.getElementById('closeModal');
const modalClienteNome = document.getElementById('modalClienteNome');
const modalClienteContato = document.getElementById('modalClienteContato');
const modalClienteEndereco = document.getElementById('modalClienteEndereco');
const modalServicoNome = document.getElementById('modalServicoNome');
const modalClienteDescricao = document.getElementById('modalClienteDescricao');
const modalDataVisita = document.getElementById('modalDataVisita');
const modalValorOrcamento = document.getElementById('modalValorOrcamento');
const modalDataPrevista = document.getElementById('modalDataPrevista');
const modalObservacoesAdmin = document.getElementById('modalObservacoesAdmin');
const btnAprovar = document.getElementById('btnAprovar');
const btnRecusar = document.getElementById('btnRecusar');
const btnGerarPDF = document.getElementById('btnGerarPDF');

// Loading Overlay
const loadingOverlay = document.getElementById("loadingOverlay");

function showLoading() {
    loadingOverlay.style.display = "flex";
}

function hideLoading() {
    loadingOverlay.style.display = "none";
}

// ========== ESTADO DA APLICAÇÃO ==========
let todasAsOrdens = [];
let ordemSelecionadaId = null;

// ========== FUNÇÕES AUXILIARES ==========

function formatarData(dataInput) {
    if (!dataInput) return '-';
    
    try {
        let data;

        if (Array.isArray(dataInput) && dataInput.length >= 3) {
            data = new Date(Date.UTC(dataInput[0], dataInput[1] - 1, dataInput[2]));
        }
        else {
            data = new Date(dataInput);
        }

        if (isNaN(data.getTime())) {
            console.error("Erro em formatarData: Data inválida recebida:", dataInput);
            return '-';
        }

        return data.toLocaleDateString('pt-BR', { timeZone: 'UTC' });

    } catch (e) {
        console.error("Erro ao formatar data:", e);
        return '-';
    }
}

function formatarDataParaInput(dataInput) {
    if (!dataInput) return '';
    
    try {
        let data;

        if (Array.isArray(dataInput) && dataInput.length === 3) {
            data = new Date(dataInput[0], dataInput[1] - 1, dataInput[2]);
        }
        else {
            data = new Date(dataInput);
        }

        if (isNaN(data.getTime())) {
            console.error("Erro em formatarDataParaInput: Data inválida recebida:", dataInput);
            return '';
        }

        const ano = data.getFullYear();
        const mes = (data.getMonth() + 1).toString().padStart(2, '0');
        const dia = data.getDate().toString().padStart(2, '0');
        
        return `${ano}-${mes}-${dia}`;

    } catch (e) {
        console.error("Erro ao formatar data para input:", e);
        return '';
    }
}

function criarBadgeStatus(status) {
    if (!status) return '';
    const statusLower = status.toLowerCase().replace('_', '-');
    const statusFormatado = formatarStatusParaExibicao(status);

    return `<span class="status-badge status-${statusLower}">${statusFormatado}</span>`;
}

// ========== RENDERIZAÇÃO DA TABELA ==========

function renderizarTabela(ordens) {
    tableBody.innerHTML = '';

    if (ordens.length === 0) {
        tableBody.innerHTML = '<tr><td colspan="6">Nenhuma ordem de serviço encontrada.</td></tr>';
        return;
    }

    ordens.forEach(ordem => {
        const tr = document.createElement('tr');
        const nomeCliente = ordem.usuario ? ordem.usuario.nome : 'Cliente não encontrado';
        const nomeServico =
            (ordem.itensDeServico && ordem.itensDeServico.length > 0)
                ? ordem.itensDeServico[0].servico.nome
                : 'Serviço não especificado';

        tr.innerHTML = `
          <td>#${ordem.id}</td>
          <td>${nomeCliente}</td>
          <td>${nomeServico}</td>
          <td>${formatarData(ordem.dataCriacao)}</td>
          <td>${criarBadgeStatus(ordem.status)}</td>
          <td>
              <button class="btn btn-primary btn-sm btn-analisar" data-id="${ordem.id}">Analisar</button>
          </td>
      `;
        tableBody.appendChild(tr);
    });

    document.querySelectorAll('.btn-analisar').forEach(btn => {
        btn.addEventListener('click', () => handleAnalisarClick(btn.dataset.id));
    });
}

// ========== MANIPULADORES DE EVENTOS (HANDLERS) ==========

async function handleAnalisarClick(id) {
    ordemSelecionadaId = id;
    abrirModal();

    try {
        const resposta = await buscarOSPorId(id);
        const ordem = resposta.entidade;
        if (!ordem || !ordem.usuario) {
            throw new Error("Dados da OS ou do usuário incompletos.");
        }
        console.log("DADOS RECEBIDOS DA API:", ordem);

        modalTitle.textContent = `Analisar Orçamento - OS #${ordem.id}`;
        modalClienteNome.textContent = ordem.usuario.nome;
        modalClienteContato.textContent = `${ordem.usuario.email || ''} | ${ordem.usuario.telefone || ''}`;
        modalClienteEndereco.textContent = `${ordem.endereco.rua}, ${ordem.endereco.numero} - ${ordem.endereco.bairro}, ${ordem.endereco.cidade}`;
        modalServicoNome.textContent =
            (ordem.itensDeServico && ordem.itensDeServico.length > 0)
                ? ordem.itensDeServico[0].servico.nome
                : 'N/A';
        modalClienteDescricao.textContent = ordem.descricao || 'Nenhuma descrição fornecida.';
        modalDataVisita.textContent = ordem.dataVisita ? formatarData(ordem.dataVisita) : 'Não especificada';

        const valorObj = ordem.valorOrcamento;
        if (valorObj && valorObj.valor !== null && valorObj.valor !== undefined) {
            modalValorOrcamento.value = parseFloat(valorObj.valor).toFixed(2);
        } else {
            modalValorOrcamento.value = '';
        }
        modalDataPrevista.value = formatarDataParaInput(ordem.dataPrevistaEntrega);
        modalObservacoesAdmin.value = ordem.observacoesAdmin || '';

        const status = ordem.status;

        const isAprovado = status === "APROVADO" || ordem.isAprovado;
        const isRecusado = status === "RECUSADO" || status === "CANCELADO";

        if (isAprovado || isRecusado) {

            modalValorOrcamento.setAttribute("disabled", true);
            modalDataPrevista.setAttribute("disabled", true);
            modalObservacoesAdmin.setAttribute("disabled", true);

            btnAprovar.style.display = "none";
            btnRecusar.style.display = "none";
        } else {

            modalValorOrcamento.removeAttribute("disabled");
            modalDataPrevista.removeAttribute("disabled");
            modalObservacoesAdmin.removeAttribute("disabled");

            btnAprovar.style.display = "inline-block";
            btnRecusar.style.display = "inline-block";
        }

    } catch (error) {
        console.error("Erro ao buscar detalhes da OS:", error);
        alert("Não foi possível carregar os detalhes da Ordem de Serviço.");
        fecharModal();
    }
}


function handleFiltroClick(filtro) {
    let ordensFiltradas = [];

    switch (filtro) {
        case 'novas':
            ordensFiltradas = todasAsOrdens.filter(o => o.status === 'NOVA' && o.isOrcamento);
            break;
        case 'aprovados':
            ordensFiltradas = todasAsOrdens.filter(o => o.isAprovado);
            break;
        case 'recusados':
            ordensFiltradas = todasAsOrdens.filter(o => o.status === 'RECUSADO' || o.status === 'CANCELADO');
            break;
        default:
            ordensFiltradas = todasAsOrdens;
    }
    renderizarTabela(ordensFiltradas);
}

async function handleAprovarClick() {
    const valor = modalValorOrcamento.value;
    const dataPrevista = modalDataPrevista.value;

    if (!valor || !dataPrevista) {
        alert("Por favor, preencha o Valor do Orçamento e a Data Prevista.");
        return;
    }

    const dados = {
        valorOrcamento: parseFloat(valor),
        dataPrevistaEntrega: dataPrevista,
        observacoesAdmin: modalObservacoesAdmin.value,
        status: 'EM_ANALISE'
    };

    try {
        showLoading();
        await aprovarOrcamento(ordemSelecionadaId, dados);
        alert(`Orçamento #${ordemSelecionadaId} aprovado com sucesso!`);
        fecharModal();
        carregarOrdens();
    } catch (error) {
        console.error("Erro ao aprovar orçamento:", error);
        alert("Falha ao aprovar o orçamento.");
    } finally {
        hideLoading();
    }
}

async function handleRecusarClick() {
    const dados = {
        observacoesAdmin: modalObservacoesAdmin.value || "Orçamento recusado pelo administrador."
    };

    try {
        showLoading();
        await recusarOrcamento(ordemSelecionadaId, dados);
        alert(`Orçamento #${ordemSelecionadaId} foi recusado.`);
        fecharModal();
        carregarOrdens();
    } catch (error) {
        console.error("Erro ao recusar orçamento:", error);
        alert("Falha ao recusar o orçamento.");
    } finally {
        hideLoading();
    }
}

function abrirModal() {
    modal.classList.add('show');
}

function fecharModal() {
    modal.classList.remove('show');
    ordemSelecionadaId = null;
}

async function carregarOrdens() {
    try {
        const resposta = await listarTodasOS();
        todasAsOrdens = resposta.lista || [];
        document.querySelector('[data-filter="novas"]').click();
    } catch (error) {
        console.error("Erro ao carregar ordens de serviço:", error);
        tableBody.innerHTML = '<tr><td colspan="6">Falha ao carregar dados. Tente novamente.</td></tr>';
    }
}

export function inicializar() {
    filterButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            filterButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            handleFiltroClick(btn.dataset.filter);
        });
    });

    searchInput.addEventListener('keyup', (e) => {
        const termo = e.target.value.toLowerCase().trim();
        const ordensFiltradas = todasAsOrdens.filter(o =>
            o.id.toString().includes(termo) ||
            (o.usuario && o.usuario.nome.toLowerCase().includes(termo))
        );
        renderizarTabela(ordensFiltradas);
        filterButtons.forEach(b => b.classList.remove('active'));
    });

    closeModalBtn.addEventListener('click', fecharModal);
    modal.addEventListener('click', (e) => {
        if (e.target === modal) fecharModal();
    });
    btnAprovar.addEventListener('click', handleAprovarClick);
    btnRecusar.addEventListener('click', handleRecusarClick);
    
    if (btnGerarPDF) {
        btnGerarPDF.addEventListener('click', async () => {
            if (!ordemSelecionadaId) {
                alert('Por favor, selecione um orçamento primeiro.');
                return;
            }
            try {
                const resposta = await buscarOSPorId(ordemSelecionadaId);
                const ordem = resposta.entidade;
                await gerarPDFOrdemServico(ordem);
            } catch (error) {
                console.error('Erro ao gerar PDF:', error);
                alert('Erro ao gerar PDF. Tente novamente.');
            }
        });
    }

    carregarOrdens();
}
