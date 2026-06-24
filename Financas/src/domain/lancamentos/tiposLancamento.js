export const tiposLancamento = ["receita", "despesa", "investimento"];

export function normalizarTipoLancamento(tipo) {
  return String(tipo || "").trim().toLowerCase();
}

export function tipoLancamentoValido(tipo) {
  return tiposLancamento.includes(tipo);
}
