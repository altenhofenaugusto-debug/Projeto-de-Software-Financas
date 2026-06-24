import { FinanceiroFacade } from "../application/facades/FinanceiroFacade.js";

const financeiroFacade = new FinanceiroFacade();

const formLancamento = document.querySelector("#lancamento-form");
const campoTipoLancamento = formLancamento.elements.tipo;
const campoCategoriaLancamento = formLancamento.elements.categoriaId;
const categoriaAjuda = document.querySelector("#categoria-ajuda");
const feedbackLancamento = document.querySelector("#mensagem-feedback");

const lancamentosTbody = document.querySelector("#lancamentos-tbody");
const listaVazia = document.querySelector("#lista-vazia");

const camposResumo = {
  saldoGeral: document.querySelector("#saldo-geral"),
  totalReceitas: document.querySelector("#total-receitas"),
  totalDespesas: document.querySelector("#total-despesas"),
  totalInvestimentos: document.querySelector("#total-investimentos"),
};

const formatadorMoeda = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

formLancamento.addEventListener("submit", (event) => {
  event.preventDefault();

  const dados = Object.fromEntries(new FormData(formLancamento));

  try {
    financeiroFacade.registrarLancamento(dados);
    formLancamento.reset();
    preencherDataPadrao();
    atualizarSelectCategoriasLancamento("");
    exibirMensagem(feedbackLancamento, "Lancamento salvo com sucesso.", "success");
    renderizarTela();
  } catch (error) {
    exibirMensagem(feedbackLancamento, error.message, "error");
  }
});

campoTipoLancamento.addEventListener("change", () => {
  atualizarSelectCategoriasLancamento("");
});

lancamentosTbody.addEventListener("click", (event) => {
  const botaoRemover = event.target.closest("[data-remover-id]");

  if (!botaoRemover) {
    return;
  }

  financeiroFacade.removerLancamento(botaoRemover.dataset.removerId);
  exibirMensagem(feedbackLancamento, "Lancamento removido.", "success");
  renderizarTela();
});

function renderizarTela() {
  atualizarSelectCategoriasLancamento(campoCategoriaLancamento.value);
  renderizarLancamentos();
  renderizarResumoFinanceiro();
}

function atualizarSelectCategoriasLancamento(categoriaSelecionada) {
  const tipo = campoTipoLancamento.value;
  campoCategoriaLancamento.innerHTML = "";
  categoriaAjuda.textContent = "";

  if (!tipo) {
    campoCategoriaLancamento.disabled = true;
    adicionarOpcao(campoCategoriaLancamento, "", "Selecione o tipo primeiro");
    return;
  }

  const categorias = financeiroFacade.listarCategoriasPorTipo(tipo);

  if (categorias.length === 0) {
    campoCategoriaLancamento.disabled = true;
    adicionarOpcao(campoCategoriaLancamento, "", "Nenhuma categoria cadastrada");
    categoriaAjuda.textContent = "Nenhuma categoria cadastrada para este tipo.";
    return;
  }

  campoCategoriaLancamento.disabled = false;
  adicionarOpcao(campoCategoriaLancamento, "", "Selecione uma categoria");

  categorias.forEach((categoria) => {
    adicionarOpcao(campoCategoriaLancamento, categoria.id, categoria.nome);
  });

  const categoriaAindaExiste = categorias.some((categoria) => categoria.id === categoriaSelecionada);
  campoCategoriaLancamento.value = categoriaAindaExiste ? categoriaSelecionada : "";
}

function renderizarLancamentos() {
  const lancamentos = financeiroFacade
    .listarLancamentos()
    .slice()
    .sort((a, b) => b.data.localeCompare(a.data));

  lancamentosTbody.innerHTML = "";
  listaVazia.classList.toggle("hidden", lancamentos.length > 0);

  lancamentos.forEach((lancamento) => {
    const linha = document.createElement("tr");

    linha.append(
      criarCelulaTipo(lancamento.tipo),
      criarCelulaTexto(lancamento.descricao),
      criarCelulaTexto(formatarMoeda(lancamento.valor)),
      criarCelulaTexto(lancamento.categoriaNome),
      criarCelulaTexto(formatarData(lancamento.data)),
      criarCelulaAcaoLancamento(lancamento.id),
    );

    lancamentosTbody.appendChild(linha);
  });
}

function renderizarResumoFinanceiro() {
  const resumo = financeiroFacade.calcularSaldoGeral();

  camposResumo.saldoGeral.textContent = formatarMoeda(resumo.saldoGeral);
  camposResumo.totalReceitas.textContent = formatarMoeda(resumo.totalReceitas);
  camposResumo.totalDespesas.textContent = formatarMoeda(resumo.totalDespesas);
  camposResumo.totalInvestimentos.textContent = formatarMoeda(resumo.totalInvestimentos);
}

function criarCelulaTexto(texto) {
  const celula = document.createElement("td");
  celula.textContent = texto;
  return celula;
}

function criarCelulaTipo(tipo) {
  const celula = document.createElement("td");
  const badge = document.createElement("span");

  badge.className = `type-badge type-${tipo}`;
  badge.textContent = formatarTipo(tipo);

  celula.appendChild(badge);
  return celula;
}

function criarCelulaAcaoLancamento(id) {
  const celula = document.createElement("td");
  const botao = document.createElement("button");

  botao.type = "button";
  botao.className = "remove-button";
  botao.dataset.removerId = id;
  botao.textContent = "Remover";

  celula.appendChild(botao);
  return celula;
}

function adicionarOpcao(select, valor, texto) {
  const option = document.createElement("option");
  option.value = valor;
  option.textContent = texto;
  select.appendChild(option);
}

function exibirMensagem(elemento, mensagem, tipo) {
  elemento.textContent = mensagem;
  elemento.className = tipo ? `feedback ${tipo}` : "feedback";
}

function preencherDataPadrao() {
  const campoData = formLancamento.elements.data;

  if (!campoData.value) {
    campoData.value = new Date().toISOString().slice(0, 10);
  }
}

function formatarMoeda(valor) {
  return formatadorMoeda.format(valor);
}

function formatarData(data) {
  return new Intl.DateTimeFormat("pt-BR", { timeZone: "UTC" }).format(new Date(`${data}T00:00:00Z`));
}

function formatarTipo(tipo) {
  const nomes = {
    receita: "Receita",
    despesa: "Despesa",
    investimento: "Investimento",
  };

  return nomes[tipo] || tipo;
}

preencherDataPadrao();
renderizarTela();
