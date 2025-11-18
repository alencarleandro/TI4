// ============================================================================
// GERADOR DE PDF - Detours Informática
// ============================================================================
// Este módulo utiliza jsPDF para gerar relatórios em PDF

// Função auxiliar para formatar dinheiro
function formatarDinheiro(valor) {
    if (valor === null || valor === undefined) return 'R$ 0,00';
    const valorNumerico = typeof valor === 'object' ? valor.valor : valor;
    return new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(valorNumerico);
}

// Função auxiliar para formatar data
function formatarData(dataInput) {
    if (!dataInput) return 'Não especificada';
    
    try {
        let data;
        if (Array.isArray(dataInput) && dataInput.length >= 3) {
            data = new Date(Date.UTC(dataInput[0], dataInput[1] - 1, dataInput[2]));
        } else {
            data = new Date(dataInput);
        }
        
        if (isNaN(data.getTime())) return 'Data inválida';
        return data.toLocaleDateString('pt-BR', { timeZone: 'UTC' });
    } catch (e) {
        return 'Data inválida';
    }
}

// Função auxiliar para formatar status
function formatarStatus(status) {
    if (!status) return 'N/A';
    return status.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase());
}

/**
 * Gera PDF de Orçamento (para cliente)
 */
export async function gerarPDFOrcamento(orcamento) {
    // Verificar se jsPDF está disponível
    if (typeof window.jsPDF === 'undefined' && (typeof window.jspdf === 'undefined' || !window.jspdf.jsPDF)) {
        // Carregar jsPDF dinamicamente
        await carregarJsPDF();
    }

    // Obter jsPDF do namespace correto
    const jsPDF = window.jsPDF || (window.jspdf && window.jspdf.jsPDF);
    if (!jsPDF) {
        throw new Error('jsPDF não está disponível');
    }
    
    const doc = new jsPDF();

    // Cabeçalho
    doc.setFontSize(20);
    doc.setTextColor(0, 158, 227); // Cor azul da marca
    doc.text('Detours Informática', 105, 20, { align: 'center' });
    
    doc.setFontSize(16);
    doc.setTextColor(0, 0, 0);
    doc.text('Proposta de Orçamento', 105, 30, { align: 'center' });

    let y = 45;

    // Informações do Orçamento
    doc.setFontSize(12);
    doc.setFont(undefined, 'bold');
    doc.text(`Nº da Proposta: ${orcamento.id}`, 20, y);
    y += 8;
    
    doc.setFont(undefined, 'normal');
    doc.text(`Data da Solicitação: ${formatarData(orcamento.dataCriacao)}`, 20, y);
    y += 8;
    doc.text(`Status: ${formatarStatus(orcamento.status)}`, 20, y);
    y += 8;
    doc.text(`Data Prevista para Entrega: ${formatarData(orcamento.dataPrevistaEntrega)}`, 20, y);
    y += 15;

    // Dados do Cliente
    if (orcamento.usuario) {
        doc.setFont(undefined, 'bold');
        doc.text('Dados do Cliente:', 20, y);
        y += 8;
        doc.setFont(undefined, 'normal');
        doc.text(`Nome: ${orcamento.usuario.nome || 'N/A'}`, 20, y);
        y += 8;
        doc.text(`Email: ${orcamento.usuario.email || 'N/A'}`, 20, y);
        y += 8;
        doc.text(`Telefone: ${orcamento.usuario.telefone || 'N/A'}`, 20, y);
        y += 15;
    }

    // Endereço
    if (orcamento.endereco) {
        doc.setFont(undefined, 'bold');
        doc.text('Endereço:', 20, y);
        y += 8;
        doc.setFont(undefined, 'normal');
        const endereco = `${orcamento.endereco.rua || ''}, ${orcamento.endereco.numero || ''} - ${orcamento.endereco.bairro || ''}, ${orcamento.endereco.cidade || ''} - ${orcamento.endereco.estado || ''}`;
        doc.text(endereco, 20, y);
        y += 15;
    }

    // Descrição
    if (orcamento.descricao) {
        doc.setFont(undefined, 'bold');
        doc.text('Descrição do Serviço:', 20, y);
        y += 8;
        doc.setFont(undefined, 'normal');
        const descricao = doc.splitTextToSize(orcamento.descricao, 170);
        doc.text(descricao, 20, y);
        y += descricao.length * 6 + 10;
    }

    // Itens do Orçamento
    doc.setFont(undefined, 'bold');
    doc.text('Itens do Orçamento:', 20, y);
    y += 10;

    if (orcamento.itensDeServico && orcamento.itensDeServico.length > 0) {
        doc.setFontSize(10);
        doc.setFont(undefined, 'bold');
        doc.text('Serviços:', 20, y);
        y += 8;
        doc.setFont(undefined, 'normal');
        
        orcamento.itensDeServico.forEach(item => {
            if (y > 270) {
                doc.addPage();
                y = 20;
            }
            doc.text(`• ${item.servico?.nome || 'Serviço'} - Quantidade: ${item.quantidade || 1}`, 25, y);
            y += 7;
        });
        y += 5;
    }

    if (orcamento.itensDePeca && orcamento.itensDePeca.length > 0) {
        doc.setFont(undefined, 'bold');
        doc.text('Peças:', 20, y);
        y += 8;
        doc.setFont(undefined, 'normal');
        
        orcamento.itensDePeca.forEach(item => {
            if (y > 270) {
                doc.addPage();
                y = 20;
            }
            const valorPeca = formatarDinheiro(item.valor);
            doc.text(`• ${item.peca?.nome || 'Peça'} - Qtd: ${item.quantidade || 1} - ${valorPeca}`, 25, y);
            y += 7;
        });
        y += 5;
    }

    // Observações do Técnico
    if (orcamento.observacoesAdmin) {
        if (y > 250) {
            doc.addPage();
            y = 20;
        }
        doc.setFontSize(12);
        doc.setFont(undefined, 'bold');
        doc.text('Observações do Técnico:', 20, y);
        y += 8;
        doc.setFont(undefined, 'normal');
        const observacoes = doc.splitTextToSize(orcamento.observacoesAdmin, 170);
        doc.text(observacoes, 20, y);
        y += observacoes.length * 6 + 10;
    }

    // Valor Total
    if (y > 250) {
        doc.addPage();
        y = 20;
    }
    doc.setFontSize(14);
    doc.setFont(undefined, 'bold');
    doc.text('Valor Total:', 20, y);
    doc.text(formatarDinheiro(orcamento.valorOrcamento), 150, y);
    y += 15;

    // Rodapé
    doc.setFontSize(8);
    doc.setTextColor(128, 128, 128);
    doc.text('Este documento foi gerado automaticamente pelo sistema Detours Informática.', 105, 285, { align: 'center' });
    doc.text(`Gerado em: ${new Date().toLocaleString('pt-BR')}`, 105, 290, { align: 'center' });

    // Salvar PDF
    doc.save(`Orcamento_${orcamento.id}_${new Date().getTime()}.pdf`);
}

/**
 * Gera PDF de Ordem de Serviço (para admin)
 */
export async function gerarPDFOrdemServico(ordem) {
    if (typeof window.jsPDF === 'undefined' && (typeof window.jspdf === 'undefined' || !window.jspdf.jsPDF)) {
        await carregarJsPDF();
    }

    // Obter jsPDF do namespace correto
    const jsPDF = window.jsPDF || (window.jspdf && window.jspdf.jsPDF);
    if (!jsPDF) {
        throw new Error('jsPDF não está disponível');
    }
    
    const doc = new jsPDF();

    // Cabeçalho
    doc.setFontSize(20);
    doc.setTextColor(0, 158, 227);
    doc.text('Detours Informática', 105, 20, { align: 'center' });
    
    doc.setFontSize(16);
    doc.setTextColor(0, 0, 0);
    doc.text('Ordem de Serviço', 105, 30, { align: 'center' });

    let y = 45;

    // Informações da OS
    doc.setFontSize(12);
    doc.setFont(undefined, 'bold');
    doc.text(`Nº da OS: ${ordem.id}`, 20, y);
    y += 8;
    
    doc.setFont(undefined, 'normal');
    doc.text(`Data de Criação: ${formatarData(ordem.dataCriacao)}`, 20, y);
    y += 8;
    doc.text(`Status: ${formatarStatus(ordem.status)}`, 20, y);
    y += 8;
    doc.text(`Data Prevista para Entrega: ${formatarData(ordem.dataPrevistaEntrega)}`, 20, y);
    y += 15;

    // Dados do Cliente
    if (ordem.usuario) {
        doc.setFont(undefined, 'bold');
        doc.text('Dados do Cliente:', 20, y);
        y += 8;
        doc.setFont(undefined, 'normal');
        doc.text(`Nome: ${ordem.usuario.nome || 'N/A'}`, 20, y);
        y += 8;
        doc.text(`Email: ${ordem.usuario.email || 'N/A'}`, 20, y);
        y += 8;
        doc.text(`Telefone: ${ordem.usuario.telefone || 'N/A'}`, 20, y);
        y += 15;
    }

    // Endereço
    if (ordem.endereco) {
        doc.setFont(undefined, 'bold');
        doc.text('Endereço:', 20, y);
        y += 8;
        doc.setFont(undefined, 'normal');
        const endereco = `${ordem.endereco.rua || ''}, ${ordem.endereco.numero || ''} - ${ordem.endereco.bairro || ''}, ${ordem.endereco.cidade || ''} - ${ordem.endereco.estado || ''}`;
        doc.text(endereco, 20, y);
        y += 15;
    }

    // Descrição
    if (ordem.descricao) {
        doc.setFont(undefined, 'bold');
        doc.text('Descrição do Serviço:', 20, y);
        y += 8;
        doc.setFont(undefined, 'normal');
        const descricao = doc.splitTextToSize(ordem.descricao, 170);
        doc.text(descricao, 20, y);
        y += descricao.length * 6 + 10;
    }

    // Itens
    doc.setFont(undefined, 'bold');
    doc.text('Itens da Ordem de Serviço:', 20, y);
    y += 10;

    if (ordem.itensDeServico && ordem.itensDeServico.length > 0) {
        doc.setFontSize(10);
        doc.setFont(undefined, 'bold');
        doc.text('Serviços:', 20, y);
        y += 8;
        doc.setFont(undefined, 'normal');
        
        ordem.itensDeServico.forEach(item => {
            if (y > 270) {
                doc.addPage();
                y = 20;
            }
            doc.text(`• ${item.servico?.nome || 'Serviço'} - Quantidade: ${item.quantidade || 1}`, 25, y);
            y += 7;
        });
        y += 5;
    }

    if (ordem.itensDePeca && ordem.itensDePeca.length > 0) {
        doc.setFont(undefined, 'bold');
        doc.text('Peças:', 20, y);
        y += 8;
        doc.setFont(undefined, 'normal');
        
        ordem.itensDePeca.forEach(item => {
            if (y > 270) {
                doc.addPage();
                y = 20;
            }
            const valorPeca = formatarDinheiro(item.valor);
            doc.text(`• ${item.peca?.nome || 'Peça'} - Qtd: ${item.quantidade || 1} - ${valorPeca}`, 25, y);
            y += 7;
        });
        y += 5;
    }

    // Observações
    if (ordem.observacoesAdmin) {
        if (y > 250) {
            doc.addPage();
            y = 20;
        }
        doc.setFontSize(12);
        doc.setFont(undefined, 'bold');
        doc.text('Observações Administrativas:', 20, y);
        y += 8;
        doc.setFont(undefined, 'normal');
        const observacoes = doc.splitTextToSize(ordem.observacoesAdmin, 170);
        doc.text(observacoes, 20, y);
        y += observacoes.length * 6 + 10;
    }

    // Valor
    if (y > 250) {
        doc.addPage();
        y = 20;
    }
    doc.setFontSize(14);
    doc.setFont(undefined, 'bold');
    doc.text('Valor Total:', 20, y);
    doc.text(formatarDinheiro(ordem.valorOrcamento), 150, y);

    // Rodapé
    doc.setFontSize(8);
    doc.setTextColor(128, 128, 128);
    doc.text('Este documento foi gerado automaticamente pelo sistema Detours Informática.', 105, 285, { align: 'center' });
    doc.text(`Gerado em: ${new Date().toLocaleString('pt-BR')}`, 105, 290, { align: 'center' });

    doc.save(`OS_${ordem.id}_${new Date().getTime()}.pdf`);
}

/**
 * Gera PDF de Pedido (para cliente)
 */
export async function gerarPDFPedido(pedido) {
    if (typeof window.jsPDF === 'undefined' && (typeof window.jspdf === 'undefined' || !window.jspdf.jsPDF)) {
        await carregarJsPDF();
    }

    // Obter jsPDF do namespace correto
    const jsPDF = window.jsPDF || (window.jspdf && window.jspdf.jsPDF);
    if (!jsPDF) {
        throw new Error('jsPDF não está disponível');
    }
    
    const doc = new jsPDF();

    // Cabeçalho
    doc.setFontSize(20);
    doc.setTextColor(0, 158, 227);
    doc.text('Detours Informática', 105, 20, { align: 'center' });
    
    doc.setFontSize(16);
    doc.setTextColor(0, 0, 0);
    doc.text('Pedido de Serviço', 105, 30, { align: 'center' });

    let y = 45;

    // Informações do Pedido
    doc.setFontSize(12);
    doc.setFont(undefined, 'bold');
    doc.text(`Nº do Pedido: ${pedido.id}`, 20, y);
    y += 8;
    
    doc.setFont(undefined, 'normal');
    doc.text(`Data de Emissão: ${formatarData(pedido.dataCriacao)}`, 20, y);
    y += 8;
    doc.text(`Status: ${formatarStatus(pedido.status)}`, 20, y);
    y += 8;
    doc.text(`Data Prevista para Entrega: ${formatarData(pedido.dataPrevistaEntrega)}`, 20, y);
    y += 15;

    // Itens do Pedido
    doc.setFont(undefined, 'bold');
    doc.text('Itens do Pedido:', 20, y);
    y += 10;

    if (pedido.itensDeServico && pedido.itensDeServico.length > 0) {
        doc.setFontSize(10);
        doc.setFont(undefined, 'bold');
        doc.text('Serviços:', 20, y);
        y += 8;
        doc.setFont(undefined, 'normal');
        
        pedido.itensDeServico.forEach(item => {
            if (y > 270) {
                doc.addPage();
                y = 20;
            }
            doc.text(`• ${item.servico?.nome || 'Serviço'} - Quantidade: ${item.quantidade || 1}`, 25, y);
            y += 7;
        });
        y += 5;
    }

    if (pedido.itensDePeca && pedido.itensDePeca.length > 0) {
        doc.setFont(undefined, 'bold');
        doc.text('Peças:', 20, y);
        y += 8;
        doc.setFont(undefined, 'normal');
        
        pedido.itensDePeca.forEach(item => {
            if (y > 270) {
                doc.addPage();
                y = 20;
            }
            const valorPeca = formatarDinheiro(item.valor);
            doc.text(`• ${item.peca?.nome || 'Peça'} - Qtd: ${item.quantidade || 1} - ${valorPeca}`, 25, y);
            y += 7;
        });
        y += 5;
    }

    // Observações
    if (pedido.observacoesAdmin) {
        if (y > 250) {
            doc.addPage();
            y = 20;
        }
        doc.setFontSize(12);
        doc.setFont(undefined, 'bold');
        doc.text('Observações do Técnico:', 20, y);
        y += 8;
        doc.setFont(undefined, 'normal');
        const observacoes = doc.splitTextToSize(pedido.observacoesAdmin, 170);
        doc.text(observacoes, 20, y);
        y += observacoes.length * 6 + 10;
    }

    // Valor Total
    if (y > 250) {
        doc.addPage();
        y = 20;
    }
    doc.setFontSize(14);
    doc.setFont(undefined, 'bold');
    doc.text('Valor Total:', 20, y);
    doc.text(formatarDinheiro(pedido.valorOrcamento), 150, y);

    // Rodapé
    doc.setFontSize(8);
    doc.setTextColor(128, 128, 128);
    doc.text('Este documento foi gerado automaticamente pelo sistema Detours Informática.', 105, 285, { align: 'center' });
    doc.text(`Gerado em: ${new Date().toLocaleString('pt-BR')}`, 105, 290, { align: 'center' });

    doc.save(`Pedido_${pedido.id}_${new Date().getTime()}.pdf`);
}

/**
 * Carrega a biblioteca jsPDF dinamicamente
 */
async function carregarJsPDF() {
    return new Promise((resolve, reject) => {
        // Verifica se já está carregado (pode estar em window.jsPDF ou window.jspdf)
        if (typeof window.jsPDF !== 'undefined' || (typeof window.jspdf !== 'undefined' && window.jspdf.jsPDF)) {
            resolve();
            return;
        }

        // Verifica se o script já existe
        const existingScript = document.querySelector('script[src*="jspdf"]');
        if (existingScript) {
            // Aguarda um pouco para o script carregar
            let attempts = 0;
            const checkInterval = setInterval(() => {
                attempts++;
                if (typeof window.jsPDF !== 'undefined' || (typeof window.jspdf !== 'undefined' && window.jspdf.jsPDF)) {
                    clearInterval(checkInterval);
                    resolve();
                } else if (attempts > 50) { // 5 segundos máximo
                    clearInterval(checkInterval);
                    reject(new Error('jsPDF não foi carregado após 5 segundos'));
                }
            }, 100);
            return;
        }

        const script = document.createElement('script');
        script.src = 'https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js';
        script.onload = () => {
            // Aguarda um pouco para garantir que o objeto está disponível
            let attempts = 0;
            const checkInterval = setInterval(() => {
                attempts++;
                // jsPDF pode estar em window.jsPDF ou window.jspdf.jsPDF
                if (typeof window.jsPDF !== 'undefined') {
                    clearInterval(checkInterval);
                    resolve();
                } else if (typeof window.jspdf !== 'undefined' && window.jspdf.jsPDF) {
                    // Se estiver em window.jspdf.jsPDF, cria um alias
                    window.jsPDF = window.jspdf.jsPDF;
                    clearInterval(checkInterval);
                    resolve();
                } else if (attempts > 50) { // 5 segundos máximo
                    clearInterval(checkInterval);
                    reject(new Error('jsPDF não foi carregado corretamente'));
                }
            }, 100);
        };
        script.onerror = () => reject(new Error('Erro ao carregar jsPDF'));
        document.head.appendChild(script);
    });
}

