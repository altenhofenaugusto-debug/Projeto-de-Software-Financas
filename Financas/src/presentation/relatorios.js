import { FinanceiroFacade } from "../application/facades/FinanceiroFacade.js";

const financeiroFacade = new FinanceiroFacade();

const camposResumo = {
  totalReceitas: document.querySelector("#relatorio-total-receitas"),
  totalDespesas: document.querySelector("#relatorio-total-despesas"),
  totalInvestimentos: document.querySelector("#relatorio-total-investimentos"),
  dinheiroEntrou: document.querySelector("#relatorio-dinheiro-entrou"),
  dinheiroSaiu: document.querySelector("#relatorio-dinheiro-saiu"),
  saldoFinal: document.querySelector("#relatorio-saldo-final"),
  situacao: document.querySelector("#relatorio-situacao"),
};

const elementos = {
  graficoGeral: document.querySelector("#grafico-geral"),
  analiseGeral: document.querySelector("#analise-geral"),
  receitas: {
    grafico: document.querySelector("#grafico-receitas"),
    total: document.querySelector("#total-receitas-relatorio"),
    maior: document.querySelector("#maior-receita"),
    descricao: document.querySelector("#descricao-receitas"),
  },
  despesas: {
    grafico: document.querySelector("#grafico-despesas"),
    total: document.querySelector("#total-despesas-relatorio"),
    maior: document.querySelector("#maior-despesa"),
    descricao: document.querySelector("#descricao-despesas"),
  },
  investimentos: {
    grafico: document.querySelector("#grafico-investimentos"),
    total: document.querySelector("#total-investimentos-relatorio"),
    maior: document.querySelector("#maior-investimento"),
    descricao: document.querySelector("#descricao-investimentos"),
  },
};

const formatadorMoeda = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

function renderizarRelatorios() {
  const dados = financeiroFacade.gerarDadosGraficosRelatorios();

  renderizarResumoGeral(dados.geral);
  renderizarGraficoGeral(dados.geral);
  renderizarAnaliseGeral(dados.geral);
  renderizarRelatorioPorTipo(dados.receitas, elementos.receitas, "receita");
  renderizarRelatorioPorTipo(dados.despesas, elementos.despesas, "despesa");
  renderizarRelatorioPorTipo(dados.investimentos, elementos.investimentos, "investimento");
}

function renderizarResumoGeral(geral) {
  camposResumo.totalReceitas.textContent = formatarMoeda(geral.totalReceitas);
  camposResumo.totalDespesas.textContent = formatarMoeda(geral.totalDespesas);
  camposResumo.totalInvestimentos.textContent = formatarMoeda(geral.totalInvestimentos);
  camposResumo.dinheiroEntrou.textContent = formatarMoeda(geral.dinheiroEntrou);
  camposResumo.dinheiroSaiu.textContent = formatarMoeda(geral.dinheiroSaiu);
  camposResumo.saldoFinal.textContent = formatarMoeda(geral.saldoFinal);
  camposResumo.situacao.textContent = formatarSituacao(geral.situacao);
  camposResumo.situacao.dataset.status = geral.situacao;
}

function renderizarGraficoGeral(geral) {
  const itens = [
    { rotulo: "Entradas", valor: geral.dinheiroEntrou, tipo: "receita" },
    { rotulo: "Saidas", valor: geral.dinheiroSaiu, tipo: "despesa" },
    { rotulo: "Saldo", valor: geral.saldoFinal, tipo: geral.saldoFinal < 0 ? "negativo" : "saldo" },
  ];

  renderizarGraficoBarras(elementos.graficoGeral, itens, Math.max(...itens.map((item) => Math.abs(item.valor)), 0));
}

function renderizarAnaliseGeral(geral) {
  const semDados = geral.totalReceitas === 0 && geral.totalDespesas === 0 && geral.totalInvestimentos === 0;

  if (semDados) {
    elementos.analiseGeral.textContent = "Cadastre lancamentos para visualizar os relatorios.";
    return;
  }

  if (geral.situacao === "positivo") {
    elementos.analiseGeral.textContent =
      "O resultado geral esta positivo, pois o dinheiro que entrou foi maior que o dinheiro que saiu.";
    return;
  }

  if (geral.situacao === "negativo") {
    elementos.analiseGeral.textContent =
      "O resultado geral esta negativo, pois o dinheiro que saiu foi maior que o dinheiro que entrou.";
    return;
  }

  elementos.analiseGeral.textContent =
    "O resultado geral esta neutro, pois o dinheiro que entrou foi igual ao dinheiro que saiu.";
}

function renderizarRelatorioPorTipo(relatorio, elemento, tipo) {
  elemento.total.textContent = formatarMoeda(relatorio.total);

  if (relatorio.categorias.length === 0) {
    elemento.maior.textContent = "Sem dados";
    elemento.descricao.textContent = criarMensagemSemDados(tipo);
    renderizarEstadoVazio(elemento.grafico, criarMensagemSemDados(tipo));
    return;
  }

  elemento.maior.textContent = relatorio.maiorCategoria.categoriaNome;
  elemento.descricao.textContent = criarDescricaoPorTipo(tipo, relatorio.maiorCategoria);

  renderizarGraficoBarras(
    elemento.grafico,
    relatorio.categorias.map((categoria) => ({
      rotulo: categoria.categoriaNome,
      valor: categoria.total,
      tipo,
    })),
    relatorio.maiorCategoria.total,
  );
}

function renderizarGraficoBarras(container, itens, maiorValor) {
  container.innerHTML = "";

  if (maiorValor === 0) {
    renderizarEstadoVazio(container, "Ainda nao ha dados suficientes para gerar uma analise detalhada.");
    return;
  }

  itens.forEach((item) => {
    const linha = document.createElement("div");
    const cabecalho = document.createElement("div");
    const trilho = document.createElement("div");
    const barra = document.createElement("div");
    const largura = Math.max((Math.abs(item.valor) / maiorValor) * 100, item.valor === 0 ? 0 : 4);

    linha.className = "bar-row";
    cabecalho.className = "bar-row-header";
    trilho.className = "bar-track";
    barra.className = `bar-fill bar-${item.tipo}`;
    barra.style.width = `${largura}%`;

    cabecalho.append(criarTexto("span", item.rotulo), criarTexto("strong", formatarMoeda(item.valor)));
    trilho.appendChild(barra);
    linha.append(cabecalho, trilho);
    container.appendChild(linha);
  });
}

function renderizarEstadoVazio(container, mensagem) {
  container.innerHTML = "";
  const vazio = document.createElement("p");
  vazio.className = "empty-state";
  vazio.textContent = mensagem;
  container.appendChild(vazio);
}

function criarTexto(tag, texto) {
  const elemento = document.createElement(tag);
  elemento.textContent = texto;
  return elemento;
}

function criarDescricaoPorTipo(tipo, maiorCategoria) {
  const mensagens = {
    receita: `Suas receitas estao concentradas principalmente na categoria ${maiorCategoria.categoriaNome}, representando a maior parte do dinheiro que entrou.`,
    despesa: `Na area de despesas, a categoria com maior impacto foi ${maiorCategoria.categoriaNome}.`,
    investimento: `Seus investimentos estao mais concentrados em ${maiorCategoria.categoriaNome}.`,
  };

  return mensagens[tipo];
}

function criarMensagemSemDados(tipo) {
  const mensagens = {
    receita: "Nenhuma receita cadastrada para gerar o relatorio.",
    despesa: "Nenhuma despesa cadastrada para gerar o relatorio.",
    investimento: "Nenhum investimento cadastrado para gerar o relatorio.",
  };

  return mensagens[tipo];
}

function formatarMoeda(valor) {
  return formatadorMoeda.format(valor);
}

function formatarSituacao(situacao) {
  const nomes = {
    positivo: "Positivo",
    negativo: "Negativo",
    neutro: "Neutro",
  };

  return nomes[situacao] || situacao;
}

renderizarRelatorios();
