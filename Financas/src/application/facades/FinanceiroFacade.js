import { LancamentoFactory } from "../../domain/factories/LancamentoFactory.js";
import { normalizarTipoLancamento, tipoLancamentoValido } from "../../domain/lancamentos/tiposLancamento.js";
import { FinanceiroCalculator } from "../services/FinanceiroCalculator.js";
import { CategoriaRepository } from "../../infrastructure/repositories/CategoriaRepository.js";
import { LancamentoRepository } from "../../infrastructure/repositories/LancamentoRepository.js";

export class FinanceiroFacade {
  constructor(lancamentoRepository = new LancamentoRepository(), categoriaRepository = new CategoriaRepository()) {
    this.lancamentoRepository = lancamentoRepository;
    this.categoriaRepository = categoriaRepository;

    this.categoriaRepository.garantirCategoriasPadrao();
    this.migrarLancamentosLegados();
  }

  registrarLancamento(dados) {
    const lancamento = LancamentoFactory.criarLancamento(dados);
    this.validarCategoriaDoLancamento(lancamento);

    return this.lancamentoRepository.salvar(lancamento);
  }

  listarLancamentos() {
    return this.lancamentoRepository.listarTodos().map((lancamento) => this.adicionarNomeDaCategoria(lancamento));
  }

  removerLancamento(id) {
    this.lancamentoRepository.remover(id);
  }

  calcularSaldoGeral() {
    return FinanceiroCalculator.calcularSaldoGeral(this.lancamentoRepository.listarTodos());
  }

  gerarResumoMensal() {
    return FinanceiroCalculator.gerarResumoMensal(this.lancamentoRepository.listarTodos());
  }

  gerarResumoPorCategoria() {
    return FinanceiroCalculator.gerarResumoPorCategoria(this.lancamentoRepository.listarTodos(), this.listarCategorias());
  }

  gerarRelatorioGeral() {
    return FinanceiroCalculator.gerarRelatorioGeral(this.lancamentoRepository.listarTodos());
  }

  gerarRelatorioReceitas() {
    return this.gerarRelatorioPorTipo("receita");
  }

  gerarRelatorioDespesas() {
    return this.gerarRelatorioPorTipo("despesa");
  }

  gerarRelatorioInvestimentos() {
    return this.gerarRelatorioPorTipo("investimento");
  }

  gerarDadosGraficosRelatorios() {
    return {
      geral: this.gerarRelatorioGeral(),
      receitas: this.gerarRelatorioReceitas(),
      despesas: this.gerarRelatorioDespesas(),
      investimentos: this.gerarRelatorioInvestimentos(),
    };
  }

  gerarRelatorioPorTipo(tipo) {
    return FinanceiroCalculator.gerarRelatorioPorTipo(
      this.lancamentoRepository.listarTodos(),
      tipo,
      this.listarCategorias(),
    );
  }

  listarCategorias() {
    return this.categoriaRepository
      .listarTodas()
      .slice()
      .sort((a, b) => a.tipo.localeCompare(b.tipo) || a.nome.localeCompare(b.nome));
  }

  listarCategoriasPorTipo(tipo) {
    const tipoNormalizado = normalizarTipoLancamento(tipo);
    return this.categoriaRepository
      .listarPorTipo(tipoNormalizado)
      .slice()
      .sort((a, b) => a.nome.localeCompare(b.nome));
  }

  criarCategoria(dados) {
    const categoria = this.validarCategoria(dados);

    return this.categoriaRepository.salvar({
      id: CategoriaRepository.criarId(),
      nome: categoria.nome,
      tipo: categoria.tipo,
      padrao: false,
    });
  }

  editarCategoria(id, dados) {
    const categoriaAtual = this.categoriaRepository.buscarPorId(id);

    if (!categoriaAtual) {
      throw new Error("Categoria nao encontrada.");
    }

    const categoriaValidada = this.validarCategoria({
      nome: dados.nome,
      tipo: dados.tipo || categoriaAtual.tipo,
    }, id);

    if (this.categoriaEstaEmUso(id) && categoriaValidada.tipo !== categoriaAtual.tipo) {
      throw new Error("Nao e possivel alterar o tipo de uma categoria em uso.");
    }

    return this.categoriaRepository.atualizar(id, {
      nome: categoriaValidada.nome,
      tipo: categoriaValidada.tipo,
    });
  }

  excluirCategoria(id) {
    if (this.categoriaEstaEmUso(id)) {
      throw new Error(
        "Esta categoria n\u00e3o pode ser exclu\u00edda porque est\u00e1 sendo usada em lan\u00e7amentos.",
      );
    }

    this.categoriaRepository.remover(id);
  }

  categoriaEstaEmUso(id) {
    return this.lancamentoRepository.listarTodos().some((lancamento) => lancamento.categoriaId === id);
  }

  validarCategoria(dados = {}, idIgnorado = null) {
    const nome = String(dados.nome || "").trim();
    const tipo = normalizarTipoLancamento(dados.tipo);

    if (!nome) {
      throw new Error("Informe o nome da categoria.");
    }

    if (!tipo) {
      throw new Error("Selecione o tipo da categoria.");
    }

    if (!tipoLancamentoValido(tipo)) {
      throw new Error("Tipo de categoria invalido.");
    }

    const categoriaDuplicada = this.categoriaRepository.buscarPorNomeETipo(nome, tipo);

    if (categoriaDuplicada && categoriaDuplicada.id !== idIgnorado) {
      throw new Error("Ja existe uma categoria com este nome para este tipo.");
    }

    return { nome, tipo };
  }

  validarCategoriaDoLancamento(lancamento) {
    const categoria = this.categoriaRepository.buscarPorId(lancamento.categoriaId);

    if (!categoria) {
      throw new Error("Selecione uma categoria valida.");
    }

    if (categoria.tipo !== lancamento.tipo) {
      throw new Error("A categoria selecionada nao pertence ao tipo do lancamento.");
    }
  }

  adicionarNomeDaCategoria(lancamento) {
    const categoria = this.categoriaRepository.buscarPorId(lancamento.categoriaId);

    return {
      ...lancamento,
      categoriaNome: categoria ? categoria.nome : "Categoria n\u00e3o encontrada",
    };
  }

  migrarLancamentosLegados() {
    const lancamentos = this.lancamentoRepository.listarTodos();
    let houveMigracao = false;

    const lancamentosMigrados = lancamentos.map((lancamento) => {
      if (lancamento.categoriaId) {
        return lancamento;
      }

      const nomeCategoria = String(lancamento.categoria || "Outros").trim() || "Outros";
      const tipo = normalizarTipoLancamento(lancamento.tipo);
      const categoriaExistente = this.categoriaRepository.buscarPorNomeETipo(nomeCategoria, tipo);
      const categoria =
        categoriaExistente ||
        this.categoriaRepository.salvar({
          id: CategoriaRepository.criarId(),
          nome: nomeCategoria,
          tipo,
          padrao: false,
        });

      houveMigracao = true;
      const { categoria: categoriaTexto, ...lancamentoSemCategoriaTexto } = lancamento;

      return {
        ...lancamentoSemCategoriaTexto,
        categoriaId: categoria.id,
      };
    });

    if (houveMigracao) {
      this.lancamentoRepository.salvarTodos(lancamentosMigrados);
    }
  }
}
