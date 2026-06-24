import { Lancamento } from "./Lancamento.js";

export class Despesa extends Lancamento {
  constructor(dados) {
    super({ ...dados, tipo: "despesa" });
  }
}
