import { FinanceiroFacade } from "../application/facades/FinanceiroFacade.js";

const financeiroFacade = new FinanceiroFacade();

const formCategoria = document.querySelector("#categoria-form");
const campoIdCategoria = formCategoria.elements.id;
const campoNomeCategoria = formCategoria.elements.nome;
const campoTipoCategoria = formCategoria.elements.tipo;
const botaoSubmitCategoria = document.querySelector("#categoria-submit");
const botaoCancelarCategoria = document.querySelector("#cancelar-edicao-categoria");
const feedbackCategoria = document.querySelector("#mensagem-categoria");
const filtroCategoria = document.querySelector("#filtro-categoria");
const categoriasTbody = document.querySelector("#categorias-tbody");
const categoriasVazias = document.querySelector("#categorias-vazias");

formCategoria.addEventListener("submit", (event) => {
  event.preventDefault();

  const dados = Object.fromEntries(new FormData(formCategoria));
  const estavaEditando = Boolean(dados.id);

  if (campoTipoCategoria.disabled) {
    dados.tipo = campoTipoCategoria.value;
  }

  try {
    if (estavaEditando) {
      financeiroFacade.editarCategoria(dados.id, dados);
    } else {
      financeiroFacade.criarCategoria(dados);
    }

    limparFormularioCategoria();
    exibirMensagem(
      feedbackCategoria,
      estavaEditando ? "Categoria atualizada com sucesso." : "Categoria criada com sucesso.",
      "success",
    );
    renderizarCategorias();
  } catch (error) {
    exibirMensagem(feedbackCategoria, error.message, "error");
  }
});

botaoCancelarCategoria.addEventListener("click", () => {
  limparFormularioCategoria();
});

filtroCategoria.addEventListener("change", () => {
  renderizarCategorias();
});

categoriasTbody.addEventListener("click", (event) => {
  const botaoEditar = event.target.closest("[data-editar-categoria-id]");
  const botaoExcluir = event.target.closest("[data-excluir-categoria-id]");

  if (botaoEditar) {
    prepararEdicaoCategoria(botaoEditar.dataset.editarCategoriaId);
    return;
  }

  if (!botaoExcluir) {
    return;
  }

  try {
    financeiroFacade.excluirCategoria(botaoExcluir.dataset.excluirCategoriaId);

    if (campoIdCategoria.value === botaoExcluir.dataset.excluirCategoriaId) {
      limparFormularioCategoria();
    }

    exibirMensagem(feedbackCategoria, "Categoria excluida com sucesso.", "success");
    renderizarCategorias();
  } catch (error) {
    exibirMensagem(feedbackCategoria, error.message, "error");
  }
});

function renderizarCategorias() {
  const tipoFiltrado = filtroCategoria.value;
  const categorias = tipoFiltrado
    ? financeiroFacade.listarCategoriasPorTipo(tipoFiltrado)
    : financeiroFacade.listarCategorias();

  categoriasTbody.innerHTML = "";
  categoriasVazias.classList.toggle("hidden", categorias.length > 0);

  categorias.forEach((categoria) => {
    const linha = document.createElement("tr");

    linha.append(
      criarCelulaTipo(categoria.tipo),
      criarCelulaTexto(categoria.nome),
      criarCelulaTexto(categoria.padrao ? "Sim" : "Nao"),
      criarCelulaAcoesCategoria(categoria.id),
    );

    categoriasTbody.appendChild(linha);
  });
}

function prepararEdicaoCategoria(id) {
  const categoria = financeiroFacade.listarCategorias().find((item) => item.id === id);

  if (!categoria) {
    exibirMensagem(feedbackCategoria, "Categoria nao encontrada.", "error");
    return;
  }

  const categoriaEmUso = financeiroFacade.categoriaEstaEmUso(categoria.id);

  campoIdCategoria.value = categoria.id;
  campoNomeCategoria.value = categoria.nome;
  campoTipoCategoria.value = categoria.tipo;
  campoTipoCategoria.disabled = categoriaEmUso;
  botaoSubmitCategoria.textContent = "Atualizar";
  botaoCancelarCategoria.classList.remove("hidden");

  exibirMensagem(
    feedbackCategoria,
    categoriaEmUso ? "Categoria em uso: somente o nome pode ser alterado." : "",
    categoriaEmUso ? "success" : "",
  );
}

function limparFormularioCategoria() {
  formCategoria.reset();
  campoIdCategoria.value = "";
  campoTipoCategoria.disabled = false;
  botaoSubmitCategoria.textContent = "Adicionar";
  botaoCancelarCategoria.classList.add("hidden");
  exibirMensagem(feedbackCategoria, "", "");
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

function criarCelulaAcoesCategoria(id) {
  const celula = document.createElement("td");
  const botaoEditar = document.createElement("button");
  const botaoExcluir = document.createElement("button");

  botaoEditar.type = "button";
  botaoEditar.className = "edit-button";
  botaoEditar.dataset.editarCategoriaId = id;
  botaoEditar.textContent = "Editar";

  botaoExcluir.type = "button";
  botaoExcluir.className = "remove-button";
  botaoExcluir.dataset.excluirCategoriaId = id;
  botaoExcluir.textContent = "Excluir";

  celula.append(botaoEditar, botaoExcluir);
  return celula;
}

function exibirMensagem(elemento, mensagem, tipo) {
  elemento.textContent = mensagem;
  elemento.className = tipo ? `feedback ${tipo}` : "feedback";
}

function formatarTipo(tipo) {
  const nomes = {
    receita: "Receita",
    despesa: "Despesa",
    investimento: "Investimento",
  };

  return nomes[tipo] || tipo;
}

renderizarCategorias();
