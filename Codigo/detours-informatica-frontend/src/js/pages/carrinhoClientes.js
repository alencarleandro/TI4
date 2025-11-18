import {
    listarOSUsuario,
    finalizarPagamento,
    cancelarOrcamento
} from '../services/ordemDeServicoService.js';
import ApiService from '../services/pagamentoService.js';

// ========== MAPEAMENTO DE ELEMENTOS DO DOM ==========
const cartItemsContainer = document.getElementById('cartItemsContainer');
const summaryValueEl = document.getElementById('summaryValue');
const summaryTotalEl = document.getElementById('summaryTotal');
const btnFinalizarPagamento = document.getElementById('btnFinalizarPagamento');
const loadingOverlay = document.getElementById("loadingOverlay");

// Modais
const modalMetodoPagamento = document.getElementById('modalMetodoPagamento');
const modalPagamentoPix = document.getElementById('modalPagamentoPix');
const modalPagamentoCartao = document.getElementById('modalPagamentoCartao');
const btnPagarPix = document.getElementById('btnPagarPix');
const btnPagarCartao = document.getElementById('btnPagarCartao');

// ========== ESTADO DA APLICAÇÃO ==========
let itensNoCarrinho = [];
let mpInstance = null;
let cardBrickController = null;
let pixBrickController = null;
let paymentIdAtual = null;

// Chave pública do Mercado Pago
const MERCADO_PAGO_PUBLIC_KEY = 'APP_USR-47009816-f751-41ba-be38-5bf8a479804f';

// ======================================
// FUNÇÕES DE LOADING
// ======================================

function showLoading() {
  if (loadingOverlay) {
    loadingOverlay.style.display = 'flex';
  }
}

function hideLoading() {
  if (loadingOverlay) {
    loadingOverlay.style.display = 'none';
  }
}

// ========== FUNÇÕES AUXILIARES ==========
function formatarDinheiro(valor) {
    if (valor === null || valor === undefined) return 'R$ 0,00';
    const valorNumerico = typeof valor === 'object' ? valor.valor : valor;
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(valorNumerico);
}

function calcularTotal() {
    return itensNoCarrinho.reduce((acc, item) => {
        const valor = typeof item.valorOrcamento === 'object' 
            ? item.valorOrcamento.valor 
            : item.valorOrcamento || 0;
        return acc + valor;
    }, 0);
}

function obterUsuarioEmail() {
    const usuarioString = localStorage.getItem('usuario');
    if (usuarioString) {
        try {
            const usuario = JSON.parse(usuarioString);
            return usuario.email || 'cliente@detours.com';
        } catch (e) {
            console.error("Erro ao parsear dados do usuário:", e);
        }
    }
    return 'cliente@detours.com';
}

// ========== INICIALIZAÇÃO DO MERCADO PAGO ==========
function inicializarMercadoPago() {
    if (typeof MercadoPago === 'undefined') {
        console.error('Mercado Pago SDK não carregado');
        return;
    }
    
    mpInstance = new MercadoPago(MERCADO_PAGO_PUBLIC_KEY, {
        locale: 'pt-BR'
    });
    
    console.log('Mercado Pago inicializado com sucesso');
}

// ========== FUNÇÕES DE MODAL ==========
function abrirModal(modal) {
    if (modal) {
        modal.style.display = 'block';
    }
}

function fecharModal(modal) {
    if (modal) {
        modal.style.display = 'none';
    }
}

function fecharTodosModais() {
    fecharModal(modalMetodoPagamento);
    fecharModal(modalPagamentoPix);
    fecharModal(modalPagamentoCartao);
}

// ========== LÓGICA DA PÁGINA ==========

function renderizarItens(itens) {
    cartItemsContainer.innerHTML = '';
    if (itens.length === 0) {
        cartItemsContainer.innerHTML = '<p>Seu carrinho está vazio. Volte para "Meus Orçamentos" para aceitar uma proposta.</p>';
        btnFinalizarPagamento.disabled = true;
        return;
    }
    btnFinalizarPagamento.disabled = false;
    itens.forEach(item => {
        const nomeServico = (item.itensDeServico && item.itensDeServico.length > 0)
            ? item.itensDeServico[0].servico.nome
            : 'Serviço Personalizado';
        const card = document.createElement('div');
        card.className = 'product-card';
        card.innerHTML = `
            <div class="product-info">
                <div class="product-details">
                    <h3 class="product-name">${nomeServico} (OS #${item.id})</h3>
                    <p class="installment-info">${item.observacoesAdmin || 'Serviço a ser realizado conforme combinado.'}</p>
                </div>
            </div>
            <div class="product-actions">
                <button class="remove-item" data-id="${item.id}" title="Remover do carrinho">
                    <i class="fas fa-trash-alt"></i>
                </button>
                <div class="price-box">
                    <span class="label">Preço:</span>
                    <span class="final-price">${formatarDinheiro(item.valorOrcamento)}</span>
                </div>
            </div>
        `;
        cartItemsContainer.appendChild(card);
    });
}

function atualizarResumo(itens) {
    const total = itens.reduce((acc, item) => {
        const valor = typeof item.valorOrcamento === 'object' 
            ? item.valorOrcamento.valor 
            : item.valorOrcamento || 0;
        return acc + valor;
    }, 0);
    summaryValueEl.textContent = formatarDinheiro(total);
    summaryTotalEl.textContent = formatarDinheiro(total);
}

// ========== PAGAMENTO COM PIX ==========
async function inicializarPixBrick() {
    if (!mpInstance) {
        inicializarMercadoPago();
    }

    const total = calcularTotal();
    const usuarioId = localStorage.getItem('usuarioId');
    const pedidoIds = itensNoCarrinho.map(item => item.id.toString()).join(',');
    
    // Limpar container anterior
    const pixContainer = document.getElementById('pixBrickContainer');
    const qrCodeContainer = document.getElementById('pixQrCodeContainer');
    pixContainer.innerHTML = '';
    qrCodeContainer.style.display = 'none';

    try {
        // Criar pagamento PIX no backend
        const dadosPix = {
            pedidoId: pedidoIds,
            usuarioId: usuarioId
        };

        showLoading();
        const respostaPix = await ApiService.pagarComPix(dadosPix);
        hideLoading();

        console.log('Resposta PIX:', respostaPix);

        // Exibir QR Code
        if (respostaPix.qrCodeBase64) {
            const qrCodeImage = document.getElementById('qrCodeImage');
            qrCodeImage.innerHTML = `<img src="data:image/png;base64,${respostaPix.qrCodeBase64}" alt="QR Code PIX" style="max-width: 250px;">`;
            
            const pixCode = document.getElementById('pixCode');
            pixCode.textContent = respostaPix.qrcode || '';
            
            qrCodeContainer.style.display = 'block';
            
            // Botão copiar código
            const btnCopiar = document.getElementById('copiarPixCode');
            btnCopiar.onclick = () => {
                navigator.clipboard.writeText(respostaPix.qrcode || '');
                btnCopiar.textContent = 'Código Copiado!';
                setTimeout(() => {
                    btnCopiar.textContent = 'Copiar Código PIX';
                }, 2000);
            };

            paymentIdAtual = respostaPix.id;
            
            // Verificar status do pagamento periodicamente
            verificarStatusPix(respostaPix.id);
        } else {
            throw new Error('QR Code não recebido do servidor');
        }
    } catch (error) {
        console.error('Erro ao processar pagamento PIX:', error);
        alert('Erro ao processar pagamento PIX: ' + error.message);
        hideLoading();
    }
}

async function verificarStatusPix(paymentId) {
    const statusPix = document.getElementById('statusPix');
    statusPix.textContent = 'Aguardando pagamento...';
    statusPix.style.color = '#009ee3';

    const intervalo = setInterval(async () => {
        try {
            const resposta = await fetch(`https://pmg-es-2025-2-ti4-3126100-detours.onrender.com/detours/pagamento/status/${paymentId}`);
            
            if (!resposta.ok) {
                console.error('Erro ao verificar status:', resposta.status);
                return;
            }
            
            const statusData = await resposta.json();
            
            // O backend agora sempre retorna um objeto JSON
            let status = null;
            if (statusData && typeof statusData === 'object') {
                if (statusData.status) {
                    status = statusData.status;
                } else if (statusData.mensagem) {
                    console.error('Erro do backend:', statusData.mensagem);
                    return;
                }
            } else if (typeof statusData === 'string') {
                // Fallback caso ainda retorne string
                status = statusData;
            }
            
            console.log('Status do pagamento:', status);
            
            if (status === 'approved' || status === 'APROVADO' || status === 'approved') {
                clearInterval(intervalo);
                statusPix.textContent = 'Pagamento aprovado!';
                statusPix.style.color = '#28a745';
                
                // Finalizar pagamentos no backend
                await finalizarTodosPagamentos();
                
                setTimeout(() => {
                    alert('Pagamento confirmado com sucesso! Seus pedidos estão em execução.');
                    window.location.href = 'pedidosClientes.html';
                }, 1500);
            } else if (status === 'rejected' || status === 'REJEITADO' || status === 'cancelled' || status === 'cancelled') {
                clearInterval(intervalo);
                statusPix.textContent = 'Pagamento não aprovado.';
                statusPix.style.color = '#dc3545';
            } else if (status === 'pending' || status === 'PENDENTE' || status === 'in_process') {
                // Continua aguardando
                statusPix.textContent = 'Aguardando pagamento...';
                statusPix.style.color = '#009ee3';
            }
        } catch (error) {
            console.error('Erro ao verificar status:', error);
        }
    }, 3000); // Verifica a cada 3 segundos

    // Limpar intervalo após 30 minutos
    setTimeout(() => {
        clearInterval(intervalo);
    }, 1800000);
}

// Verificação de status para pagamento com cartão
async function verificarStatusCartao(paymentId) {
    const statusCartao = document.getElementById('statusCartao');
    if (statusCartao) {
        statusCartao.textContent = 'Aguardando confirmação do emissor...';
        statusCartao.style.color = '#009ee3';
    }

    const intervalo = setInterval(async () => {
        try {
            const resposta = await fetch(`https://pmg-es-2025-2-ti4-3126100-detours.onrender.com/detours/pagamento/status/${paymentId}`);
            if (!resposta.ok) {
                console.error('Erro ao verificar status:', resposta.status);
                return;
            }

            const statusData = await resposta.json();
            let status = null;
            if (statusData && typeof statusData === 'object') {
                status = statusData.status || null;
            } else if (typeof statusData === 'string') {
                status = statusData;
            }

            console.log('Status do pagamento (cartão):', status);

            if (status === 'approved' || status === 'APROVADO') {
                clearInterval(intervalo);
                if (statusCartao) {
                    statusCartao.textContent = 'Pagamento aprovado!';
                    statusCartao.style.color = '#28a745';
                }
                await finalizarTodosPagamentos();
                setTimeout(() => {
                    alert('Pagamento confirmado com sucesso! Seus pedidos estão em execução.');
                    window.location.href = 'pedidosClientes.html';
                }, 1500);
            } else if (status === 'rejected' || status === 'REJEITADO' || status === 'cancelled') {
                clearInterval(intervalo);
                if (statusCartao) {
                    statusCartao.textContent = 'Pagamento não aprovado.';
                    statusCartao.style.color = '#dc3545';
                }
            } else if (status === 'pending' || status === 'PENDENTE' || status === 'in_process') {
                if (statusCartao) {
                    statusCartao.textContent = 'Pagamento em análise...';
                    statusCartao.style.color = '#009ee3';
                }
            }
        } catch (error) {
            console.error('Erro ao verificar status do cartão:', error);
        }
    }, 3000);

    setTimeout(() => {
        clearInterval(intervalo);
    }, 1800000);
}

// ========== PAGAMENTO COM CARTÃO ==========
function inicializarCardBrick() {
    if (!mpInstance) {
        inicializarMercadoPago();
    }

    const total = calcularTotal();
    const usuarioId = localStorage.getItem('usuarioId');
    const pedidoIds = itensNoCarrinho.map(item => item.id.toString()).join(',');
    const email = obterUsuarioEmail();

    // Limpar container anterior
    const cardContainer = document.getElementById('cardBrickContainer');
    cardContainer.innerHTML = '';

    const bricksBuilder = mpInstance.bricks();

    const renderCardPaymentBrick = async (bricksBuilder) => {
        try {
            cardBrickController = await bricksBuilder.create(
                'cardPayment',
                'cardBrickContainer',
                {
                    initialization: {
                        amount: total,
                        payer: {
                            email: email
                        }
                    },
                    customization: {
                        visual: {
                            style: {
                                theme: 'default',
                                customVariables: {
                                    formBackgroundColor: '#ffffff',
                                    baseColor: '#009ee3'
                                }
                            }
                        },
                        // Solicita campos de identificação do pagador no próprio Brick
                        fields: {
                            identification: {
                                required: true
                            }
                        },
                        paymentMethods: {
                            creditCard: 'all',
                            debitCard: 'all',
                            ticket: false,
                            bankTransfer: false
                        }
                    },
                    callbacks: {
                        onReady: () => {
                            console.log('Card Brick pronto');
                        },
                        onSubmit: async (cardFormData) => {
                            console.log('Dados do cartão:', cardFormData);
                            
                            try {
                                showLoading();
                                
                                // Preparar dados para o backend
                                // O payment_method_id do Mercado Pago já vem correto (ex: "master", "visa", "amex", etc)
                                const paymentMethodId = cardFormData.payment_method_id || 'visa';
                                const isDebit = paymentMethodId === 'debit_card' || cardFormData.payment_type_id === 'debit_card';

                                // Tenta obter identificação do pagador do próprio Brick
                                const payerIdentificationType = cardFormData?.payer?.identification?.type || 'CPF';
                                const payerIdentificationNumber = cardFormData?.payer?.identification?.number || (JSON.parse(localStorage.getItem('usuario') || '{}').cpf || '').replace(/\D/g, '');
                                // Nome/sobrenome padrão solicitados: Leandro Clemente (caso o Brick não envie)
                                const payerFirstName = cardFormData?.payer?.first_name || 'Leandro';
                                const payerLastName = cardFormData?.payer?.last_name || 'Clemente';
                                
                                const dadosPagamento = {
                                    pedidoId: pedidoIds,
                                    usuarioId: usuarioId,
                                    payerEmail: email,
                                    tokenCartao: cardFormData.token,
                                    issuerId: cardFormData.issuer_id?.toString() || '',
                                    parcelas: cardFormData.installments || 1,
                                    metodoPagamento: isDebit ? 'debit_card' : 'credit_card',
                                    bandeira: paymentMethodId, // Usar o payment_method_id correto do Mercado Pago
                                    valorTotal: total,
                                    payerFirstName,
                                    payerLastName,
                                    payerIdentificationType,
                                    payerIdentificationNumber
                                };

                                console.log('Enviando pagamento:', dadosPagamento);
                                
                                const resposta = await ApiService.processarPagamentoCartao(dadosPagamento);
                                
                                console.log('Resposta do pagamento:', resposta);
                                
                                hideLoading();
                                
                                if (resposta.status === 'approved' || resposta.status === 'APROVADO') {
                                    const statusCartao = document.getElementById('statusCartao');
                                    statusCartao.textContent = 'Pagamento aprovado!';
                                    statusCartao.style.color = '#28a745';
                                    
                                    // Finalizar pagamentos no backend
                                    await finalizarTodosPagamentos();
                                    
                                    setTimeout(() => {
                                        alert('Pagamento confirmado com sucesso! Seus pedidos estão em execução.');
                                        window.location.href = 'pedidosClientes.html';
                                    }, 1500);
                                } else if (resposta.status === 'in_process' || resposta.status === 'pending' || resposta.status === 'PENDENTE') {
                                    const statusCartao = document.getElementById('statusCartao');
                                    statusCartao.textContent = 'Pagamento em análise. Aguardando confirmação do emissor...';
                                    statusCartao.style.color = '#009ee3';

                                    // Verifica o status periodicamente até aprovar/rejeitar
                                    verificarStatusCartao(resposta.id);
                                } else {
                                    throw new Error('Pagamento não foi aprovado: ' + (resposta.status || 'Status desconhecido'));
                                }
                            } catch (error) {
                                console.error('Erro ao processar pagamento:', error);
                                hideLoading();
                                alert('Erro ao processar pagamento: ' + error.message);
                            }
                        },
                        onError: (error) => {
                            console.error('Erro no Card Brick:', error);
                            alert('Erro no formulário de pagamento: ' + error.message);
                        }
                    }
                }
            );
        } catch (error) {
            console.error('Erro ao criar Card Brick:', error);
            alert('Erro ao inicializar formulário de pagamento: ' + error.message);
        }
    };

    renderCardPaymentBrick(bricksBuilder);
}

// ========== FINALIZAR TODOS OS PAGAMENTOS ==========
async function finalizarTodosPagamentos() {
    try {
        for (const item of itensNoCarrinho) {
            await finalizarPagamento(item.id);
        }
    } catch (error) {
        console.error('Erro ao finalizar pagamentos:', error);
        throw error;
    }
}

// ========== HANDLERS DE PAGAMENTO ==========
async function handleFinalizarPagamento() {
    if (itensNoCarrinho.length === 0) {
        alert("Seu carrinho está vazio.");
        return;
    }
    
    // Abrir modal de seleção de método de pagamento
    abrirModal(modalMetodoPagamento);
}

async function handlePagarPix() {
    fecharModal(modalMetodoPagamento);
    abrirModal(modalPagamentoPix);
    await inicializarPixBrick();
}

function handlePagarCartao() {
    fecharModal(modalMetodoPagamento);
    abrirModal(modalPagamentoCartao);
    inicializarCardBrick();
}

async function handleRemoverItem(id) {
    if (!confirm("Tem certeza que deseja remover este serviço do carrinho? Isso irá cancelar a solicitação de orçamento.")) return;
    
    showLoading();
    try {
        const usuarioId = localStorage.getItem('usuarioId');
        await cancelarOrcamento(id, { motivo: "Removido do carrinho pelo cliente", usuarioId });
        alert("Serviço removido do carrinho com sucesso.");
        carregarCarrinho();
    } catch (error) {
        console.error("Erro ao remover item:", error);
        alert("Não foi possível remover o item. Tente novamente.");
        hideLoading();
    }
}

// ================================================================
// FUNÇÃO COM MAIS LOGS DE DEPURAÇÃO
// ================================================================
async function carregarCarrinho() {
    const usuarioId = localStorage.getItem('usuarioId');
    if (!usuarioId) return;

    showLoading();
    try {
        console.log("--- INÍCIO DO FLUXO DO CARRINHO ---");
        const resposta = await listarOSUsuario(usuarioId);
        const listaCompleta = resposta.lista || [];

        console.log("1. DADOS BRUTOS recebidos do backend na página do carrinho:", listaCompleta);

        console.log("2. Verificando cada item ANTES do filtro...");
        itensNoCarrinho = listaCompleta.filter(os => {
            console.log(`- Verificando OS #${os.id} | Status: '${os.status}' | isOrcamento: ${os.isOrcamento}`);
            return os.status === 'AGUARDANDO_PAGAMENTO';
        });

        console.log("3. ITENS QUE PASSARAM NO FILTRO (devem estar no carrinho):", itensNoCarrinho);
        
        renderizarItens(itensNoCarrinho);
        atualizarResumo(itensNoCarrinho);
    } catch (error) {
        console.error("ERRO CRÍTICO ao carregar o carrinho:", error);
        cartItemsContainer.innerHTML = '<p>Não foi possível carregar os itens do seu carrinho.</p>';
    } finally {
        hideLoading();
    }
}

// ========== INICIALIZAÇÃO ==========
export function inicializarPaginaCarrinho() {
    // Inicializar Mercado Pago
    inicializarMercadoPago();
    
    // Event listeners do botão de finalizar pagamento
    btnFinalizarPagamento.addEventListener('click', handleFinalizarPagamento);
    
    // Event listeners dos botões de método de pagamento
    if (btnPagarPix) {
        btnPagarPix.addEventListener('click', handlePagarPix);
    }
    
    if (btnPagarCartao) {
        btnPagarCartao.addEventListener('click', handlePagarCartao);
    }
    
    // Event listeners para fechar modais
    const fecharModalMetodo = document.getElementById('fecharModalMetodo');
    const fecharModalPix = document.getElementById('fecharModalPix');
    const fecharModalCartao = document.getElementById('fecharModalCartao');
    
    if (fecharModalMetodo) {
        fecharModalMetodo.addEventListener('click', () => fecharModal(modalMetodoPagamento));
    }
    
    if (fecharModalPix) {
        fecharModalPix.addEventListener('click', () => {
            fecharModal(modalPagamentoPix);
            // Limpar intervalos de verificação
            paymentIdAtual = null;
        });
    }
    
    if (fecharModalCartao) {
        fecharModalCartao.addEventListener('click', () => {
            fecharModal(modalPagamentoCartao);
            // Limpar brick do cartão
            if (cardBrickController) {
                cardBrickController.unmount();
                cardBrickController = null;
            }
        });
    }
    
    // Fechar modais ao clicar fora
    if (modalMetodoPagamento) {
        modalMetodoPagamento.addEventListener('click', (e) => {
            if (e.target === modalMetodoPagamento) {
                fecharModal(modalMetodoPagamento);
            }
        });
    }
    
    if (modalPagamentoPix) {
        modalPagamentoPix.addEventListener('click', (e) => {
            if (e.target === modalPagamentoPix) {
                fecharModal(modalPagamentoPix);
                paymentIdAtual = null;
            }
        });
    }
    
    if (modalPagamentoCartao) {
        modalPagamentoCartao.addEventListener('click', (e) => {
            if (e.target === modalPagamentoCartao) {
                fecharModal(modalPagamentoCartao);
                if (cardBrickController) {
                    cardBrickController.unmount();
                    cardBrickController = null;
                }
            }
        });
    }
    
    // Event listener para remover itens
    cartItemsContainer.addEventListener('click', (event) => {
        const removeButton = event.target.closest('.remove-item');
        if (removeButton) {
            const id = removeButton.dataset.id;
            handleRemoverItem(id);
        }
    });
    
    carregarCarrinho();
}
