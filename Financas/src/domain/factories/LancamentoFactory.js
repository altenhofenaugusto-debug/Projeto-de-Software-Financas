import { Receita } from "../lancamentos/Receita.js";
import { Despesa } from "../lancamentos/Despesa.js";
import { Investimento } from "../lancamentos/Investimento.js";
import { normalizarTipoLancamento, tipoLancamentoValido } from "../lancamentos/tiposLancamento.js";

export class LancamentoFactory {
  static criarLancamento(dados) {
    const lancamentoValido = LancamentoFactory.validarENormalizar(dados);

    // Factory Method: a criacao dos tipos concretos fica centralizada aqui.
    switch (lancamentoValido.tipo) {
      case "receita":
        return new Receita(lancamentoValido);
      case "despesa":
        return new Despesa(lancamentoValido);
      case "investimento":
        return new Investimento(lancamentoValido);
      default:
        throw new Error("Tipo de lancamento invalido.");
    }
  }

  static validarENormalizar(dados = {}) {
    const tipo = normalizarTipoLancamento(dados.tipo);
    const descricao = String(dados.descricao || "").trim();
    const categoriaId = String(dados.categoriaId || "").trim();
    const data = String(dados.data || "").trim();
    const valor = LancamentoFactory.converterValor(dados.valor);

    if (!tipo) {
      throw new Error("Selecione um tipo de lancamento.");
    }

    if (!tipoLancamentoValido(tipo)) {
      throw new Error("Tipo de lancamento invalido.");
    }

    if (!descricao) {
      throw new Error("Informe uma descricao.");
    }

    if (!Number.isFinite(valor) || valor <= 0) {
      throw new Error("Informe um valor maior que zero.");
    }

    if (!categoriaId) {
      throw new Error("Selecione uma categoria.");
    }

    if (!data || Number.isNaN(Date.parse(`${data}T00:00:00`))) {
      throw new Error("Informe uma data valida.");
    }

    return {
      id: dados.id || LancamentoFactory.criarId(),
      tipo,
      descricao,
      valor,
      categoriaId,
      data,
    };
  }

  static converterValor(valor) {
    if (typeof valor === "number") {
      return valor;
    }

    return Number(String(valor || "").replace(",", "."));
  }

  static criarId() {
    if (globalThis.crypto && typeof globalThis.crypto.randomUUID === "function") {
      return globalThis.crypto.randomUUID();
    }

    return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
  }
}
