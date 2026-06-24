import { Lancamento } from "./Lancamento.js";

export class Receita extends Lancamento {
  constructor(dados) {
    super({ ...dados, tipo: "receita" });
  }
}
