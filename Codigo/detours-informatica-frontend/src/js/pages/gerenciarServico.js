// ../src/js/pages/gerenciarServico.js

// Importa usando os nomes do seu arquivo original
import {
    listarServicos,
    criarServico,
    excluirServico,
    atualizarServico
} from "../services/gerenciarServicosService.js";

// =========================
// MAPEAMENTO DE ELEMENTOS DO DOM (MODAIS)
// =========================
const modalCadastro = document.getElementById("modalCadastroServico");
const modalEditar = document.getElementById("modalEditarServico");
const formCadastro = document.getElementById("formCadastroServico");
const formEditar = document.getElementById("formEditarServico");
const loadingOverlay = document.getElementById("loadingOverlay");

// ====================== LOADING ======================
function mostrarLoading() {
  if (loadingOverlay) loadingOverlay.style.display = "flex";
}

function esconderLoading() {
  if (loadingOverlay) loadingOverlay.style.display = "none";
}

// =========================
// Função para formatar dados antes de enviar
// =========================
function formatarDadosServico(dados) {
    const formatado = {};
    for (const campo in dados) {
        let valor = dados[campo];
        if (typeof valor === "string") valor = valor.trim();
        
        // Ajuste para campos de valor (vindo do JS anterior)
        if ((campo === "valorServico" || campo === "valorMinimo" || campo === "valorMaximo") && valor !== "" && valor !== null) {
            valor = String(valor).replace(",", "."); // Aceita vírgula
            if (!isNaN(valor)) valor = parseFloat(valor).toFixed(2);
        }

        if (campo === "imagemUrl" && valor) {
            try { new URL(valor); } 
            catch { console.warn(`⚠️ URL inválida para imagem: ${valor}`); valor = null; }
        }
        if (valor === "" || valor === undefined) valor = null;
        formatado[campo] = valor;
    }
    return formatado;
}

// =========================
// Função utilitária para valores de input
// =========================
function valorParaInput(valor) {
    // Converte null/undefined para string vazia, e números para string com vírgula
    return valor != null ? String(valor).replace(".", ",") : "";
}

// =========================
// Máscara para valor
// =========================
function aplicarMascaraValor(input) {
    if (!input) return;
    input.addEventListener("input", () => {
        let valor = input.value.replace(/\D/g, ""); // Remove tudo que não é dígito
        if (valor === "") {
            input.value = "";
            return;
        }
        valor = (parseInt(valor, 10) / 100).toFixed(2); // Divide por 100
        input.value = valor.replace(".", ","); // Formata com vírgula
    });
}

["valorServico", "valorMinimo", "valorMaximo", "editarValorServico", "editarValorMinimo", "editarValorMaximo"]
    .forEach(id => { const el = document.getElementById(id); if (el) aplicarMascaraValor(el); });

// =========================
// Controle de exibição de campos conforme tipoPreco
// =========================
function configurarCamposTipoPreco(selectId, campoFixoId, campoFaixaId) {
    const select = document.getElementById(selectId);
    const campoFixo = document.getElementById(campoFixoId);
    const campoFaixa = document.getElementById(campoFaixaId);
    
    if (!select || !campoFixo || !campoFaixa) return; // Proteção

    const atualizarCampos = () => {
        if (select.value === "FIXO") { campoFixo.style.display = "block"; campoFaixa.style.display = "none"; }
        else if (select.value === "FAIXA") { campoFixo.style.display = "none"; campoFaixa.style.display = "block"; }
        else { campoFixo.style.display = "none"; campoFaixa.style.display = "none"; }
    };
    
    select.addEventListener("change", atualizarCampos);
    atualizarCampos(); // Garante o estado inicial correto
}

configurarCamposTipoPreco("tipoPreco", "campoValorFixo", "campoFaixaPreco");
configurarCamposTipoPreco("editarTipoPreco", "editarCampoValorFixo", "editarCampoFaixaPreco");

// =========================
// Abrir/fechar modais (PADRÃO NOVO)
// =========================
document.getElementById("addBtn").addEventListener("click", () => {
    console.log("Abrindo modal de cadastro");
    formCadastro.reset(); // Limpa o formulário
    document.getElementById("tipoPreco").dispatchEvent(new Event("change")); // Garante que os campos de preço resetem
    modalCadastro.classList.add("show");
});

document.getElementById("fecharModal").addEventListener("click", () => {
    console.log("Fechando modal de cadastro");
    modalCadastro.classList.remove("show");
});

document.getElementById("fecharModalEditar").addEventListener("click", () => {
    console.log("Fechando modal de edição");
    modalEditar.classList.remove("show");
});

// Fechar ao clicar no overlay
modalCadastro.addEventListener("click", (e) => {
    if (e.target === modalCadastro) {
        modalCadastro.classList.remove("show");
    }
});

modalEditar.addEventListener("click", (e) => {
    if (e.target === modalEditar) {
        modalEditar.classList.remove("show");
    }
});

// =========================
// Carregar tabela de serviços
// =========================
async function carregarTabela(filtro = "") {
    mostrarLoading();
    try {
        console.log("Carregando tabela de serviços...");
        const data = await listarServicos();
        const tbody = document.getElementById("catalogTableBody");
        tbody.innerHTML = "";
        const filtroLower = filtro.trim().toLowerCase();

        const servicos = (data.lista || data.data || []);
        
        if (servicos.length === 0) {
             tbody.innerHTML = '<tr><td colspan="6">Nenhum serviço cadastrado.</td></tr>';
             return;
        }

        servicos.forEach(servico => {
            if (!filtroLower || servico.nome?.toLowerCase().includes(filtroLower) || servico.descricao?.toLowerCase().includes(filtroLower)) {
                
                let precoDisplay = "";
                // Verifica o tipo de preço e formata a exibição
                if (servico.tipoPreco === "FIXO") {
                    precoDisplay = `R$ ${valorParaInput(servico.valorServico?.valor || servico.valorServico)}`;
                } else if (servico.tipoPreco === "FAIXA") {
                    precoDisplay = `R$ ${valorParaInput(servico.valorMinimo?.valor || servico.valorMinimo)} - R$ ${valorParaInput(servico.valorMaximo?.valor || servico.valorMaximo)}`;
                } else {
                    precoDisplay = "Sob orçamento";
                }

                const tr = document.createElement("tr");
                tr.innerHTML = `
                    <td><img src="${servico.imagemUrl || 'https://via.placeholder.com/50'}" alt="${servico.nome}" style="width:50px;height:50px; object-fit: cover; border-radius: 4px;"></td>
                    <td>${servico.nome}</td>
                    <td>${precoDisplay}</td>
                    <td>${servico.descricao || ""}</td>
                    <td>${servico.observacao || ""}</td>
                `;

                const tdAcoes = document.createElement("td");
                
                // Botão Editar (REVERTIDO AO ORIGINAL)
                const btnEditar = document.createElement("button");
                btnEditar.textContent = "Editar"; // <-- MANTIDO COMO TEXTO
                btnEditar.addEventListener("click", () => {
                    console.log("💥 Botão de editar clicado!", servico);
                    // Passa todos os parâmetros, como no seu original
                    abrirModalEditar(
                        servico.id,
                        servico.nome,
                        servico.tipoPreco,
                        valorParaInput(servico.valorServico?.valor || servico.valorServico),
                        valorParaInput(servico.valorMinimo?.valor || servico.valorMinimo),
                        valorParaInput(servico.valorMaximo?.valor || servico.valorMaximo),
                        servico.descricao || "",
                        servico.observacao || "",
                        servico.imagemUrl || "",
                        servico.opcoesServico || ""
                    );
                });

                // Botão Excluir (REVERTIDO AO ORIGINAL)
                const btnExcluir = document.createElement("button");
                btnExcluir.textContent = "Excluir"; // <-- MANTIDO COMO TEXTO
                btnExcluir.addEventListener("click", () => remover(servico.id));

                tdAcoes.appendChild(btnEditar);
                tdAcoes.appendChild(btnExcluir);
                tr.appendChild(tdAcoes);
                tbody.appendChild(tr);
            }
        });

        console.log("Tabela carregada com sucesso!");
    } catch (err) {
        console.error("❌ Erro ao carregar serviços:", err);
        alert("Erro ao carregar serviços");
    } finally {
        esconderLoading();
    }
}

// =========================
// Eventos de busca
// =========================
document.getElementById("searchBtn").addEventListener("click", () => carregarTabela(document.getElementById("searchInput").value));
document.getElementById("searchInput").addEventListener("keypress", e => {
    if (e.key === "Enter") { e.preventDefault(); carregarTabela(e.target.value); }
});

// =========================
// Remover serviço
// =========================
async function remover(id) {
    if (!confirm("Tem certeza que deseja excluir?")) return;
    mostrarLoading();
    try {
        console.log(`Tentando remover serviço ID: ${id}`);
        await excluirServico(id); // Usando 'excluirServico'
        alert("Serviço excluído com sucesso!");
        carregarTabela();
    } catch (err) {
        console.error("❌ Erro ao excluir serviço:", err);
        alert("Erro ao excluir serviço");
        esconderLoading();
    }
}

// =========================
// Cadastro de novo serviço
// =========================
formCadastro.addEventListener("submit", async e => {
    e.preventDefault();
    console.log("Tentando criar novo serviço...");
    mostrarLoading();

    let dados = {
        nome: document.getElementById("nomeServico").value,
        tipoPreco: document.getElementById("tipoPreco").value,
        valorServico: document.getElementById("valorServico").value,
        valorMinimo: document.getElementById("valorMinimo").value,
        valorMaximo: document.getElementById("valorMaximo").value,
        descricao: document.getElementById("descricaoServico").value,
        observacao: document.getElementById("observacaoServico").value,
        imagemUrl: document.getElementById("imagemUrl").value,
        opcoesServico: document.getElementById("opcoesServico").value
    };

    dados = formatarDadosServico(dados);

    try {
        await criarServico(dados); // Usando 'criarServico'
        alert("✅ Serviço criado com sucesso!");
        formCadastro.reset();
        modalCadastro.classList.remove("show"); // MODIFICADO
        carregarTabela();
    } catch (err) {
        console.error("❌ Erro ao criar serviço:", err);
        alert("Erro ao criar serviço");
        esconderLoading();
    }
});

// =========================
// Abrir modal de edição (Como no seu original)
// =========================
window.abrirModalEditar = (id, nome, tipoPreco, valorServico, valorMinimo, valorMaximo, descricao, observacao, imagemUrl, opcoesServico) => {
    console.log("Abrindo modal de edição:", { id, nome });
    document.getElementById("editarIdServico").value = id;
    document.getElementById("editarNomeServico").value = nome;
    document.getElementById("editarTipoPreco").value = tipoPreco;
    document.getElementById("editarValorServico").value = valorServico;
    document.getElementById("editarValorMinimo").value = valorMinimo;
    document.getElementById("editarValorMaximo").value = valorMaximo;
    document.getElementById("editarDescricaoServico").value = descricao;
    document.getElementById("editarObservacaoServico").value = observacao;
    document.getElementById("editarImagemUrl").value = imagemUrl;
    document.getElementById("editarOpcoesServico").value = opcoesServico;

    document.getElementById("editarTipoPreco").dispatchEvent(new Event("change"));
    modalEditar.classList.add("show"); // MODIFICADO
};

// =========================
// Salvar alterações do serviço (COMPLETO)
// =========================
formEditar.addEventListener("submit", async e => {
    e.preventDefault();
    console.log("Tentando salvar alterações do serviço...");
    mostrarLoading();

    const id = document.getElementById("editarIdServico").value;
    let dados = {
        nome: document.getElementById("editarNomeServico").value,
        tipoPreco: document.getElementById("editarTipoPreco").value,
        valorServico: document.getElementById("editarValorServico").value,
        valorMinimo: document.getElementById("editarValorMinimo").value,
        valorMaximo: document.getElementById("editarValorMaximo").value,
        descricao: document.getElementById("editarDescricaoServico").value,
        observacao: document.getElementById("editarObservacaoServico").value,
        imagemUrl: document.getElementById("editarImagemUrl").value,
        opcoesServico: document.getElementById("editarOpcoesServico").value
    };

    dados = formatarDadosServico(dados);

    try {
        await atualizarServico(id, dados);
        alert("✅ Serviço atualizado com sucesso!");
        formEditar.reset();
        modalEditar.classList.remove("show"); // MODIFICADO
        carregarTabela();
    } catch (err) {
        console.error("❌ Erro ao atualizar serviço:", err);
        alert("Erro ao atualizar serviço");
        esconderLoading();
    }
});

// =========================
// Inicialização
// =========================
console.log("Inicializando aplicação...");
carregarTabela();
window.remover = remover; // Mantém a função remover global (como no seu original)