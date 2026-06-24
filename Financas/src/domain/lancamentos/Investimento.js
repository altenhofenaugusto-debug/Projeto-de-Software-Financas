import { Lancamento } from "./Lancamento.js";

export class Investimento extends Lancamento {
  constructor(dados) {
    super({ ...dados, tipo: "investimento" });
  }
}
