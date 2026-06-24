const storageKey = "controle-financeiro-pessoal:lancamentos";

export class LancamentoRepository {
  constructor(storage = globalThis.localStorage) {
    this.storage = storage;
  }

  salvar(lancamento) {
    const lancamentos = this.listarTodos();
    const lancamentoSerializado = typeof lancamento.toJSON === "function" ? lancamento.toJSON() : lancamento;

    lancamentos.push(lancamentoSerializado);
    this.salvarTodos(lancamentos);

    return lancamentoSerializado;
  }

  listarTodos() {
    const dadosSalvos = this.storage.getItem(storageKey);

    if (!dadosSalvos) {
      return [];
    }

    try {
      const lancamentos = JSON.parse(dadosSalvos);
      return Array.isArray(lancamentos) ? lancamentos : [];
    } catch {
      return [];
    }
  }

  remover(id) {
    const lancamentosAtualizados = this.listarTodos().filter((lancamento) => lancamento.id !== id);
    this.salvarTodos(lancamentosAtualizados);
  }

  salvarTodos(lancamentos) {
    this.storage.setItem(storageKey, JSON.stringify(lancamentos));
  }
}
