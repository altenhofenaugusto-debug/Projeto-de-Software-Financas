export class Lancamento {
  constructor({ id, tipo, descricao, valor, categoriaId, data }) {
    this.id = id;
    this.tipo = tipo;
    this.descricao = descricao;
    this.valor = valor;
    this.categoriaId = categoriaId;
    this.data = data;
  }

  toJSON() {
    return {
      id: this.id,
      tipo: this.tipo,
      descricao: this.descricao,
      valor: this.valor,
      categoriaId: this.categoriaId,
      data: this.data,
    };
  }
}
