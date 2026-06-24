import { categoriasPadrao } from "../../domain/categorias/categoriasPadrao.js";

const storageKey = "controle-financeiro-pessoal:categorias";

export class CategoriaRepository {
  constructor(storage = globalThis.localStorage) {
    this.storage = storage;
  }

  garantirCategoriasPadrao() {
    const categorias = this.listarTodas();
    const idsExistentes = new Set(categorias.map((categoria) => categoria.id));
    const categoriasFaltantes = categoriasPadrao.filter((categoriaPadrao) => {
      const nomeJaExiste = categorias.some(
        (categoria) =>
          categoria.tipo === categoriaPadrao.tipo &&
          CategoriaRepository.normalizarNome(categoria.nome) === CategoriaRepository.normalizarNome(categoriaPadrao.nome),
      );

      return !idsExistentes.has(categoriaPadrao.id) && !nomeJaExiste;
    });

    if (categoriasFaltantes.length === 0) {
      return categorias;
    }

    const categoriasAtualizadas = [...categorias, ...categoriasFaltantes];
    this.salvarTodas(categoriasAtualizadas);

    return categoriasAtualizadas;
  }

  salvar(categoria) {
    const categorias = this.listarTodas();
    const categoriaSerializada = { ...categoria };

    categorias.push(categoriaSerializada);
    this.salvarTodas(categorias);

    return categoriaSerializada;
  }

  listarTodas() {
    const dadosSalvos = this.storage.getItem(storageKey);

    if (!dadosSalvos) {
      return [];
    }

    try {
      const categorias = JSON.parse(dadosSalvos);
      return Array.isArray(categorias) ? categorias : [];
    } catch {
      return [];
    }
  }

  listarPorTipo(tipo) {
    return this.listarTodas().filter((categoria) => categoria.tipo === tipo);
  }

  buscarPorId(id) {
    return this.listarTodas().find((categoria) => categoria.id === id) || null;
  }

  buscarPorNomeETipo(nome, tipo) {
    const nomeNormalizado = CategoriaRepository.normalizarNome(nome);

    return (
      this.listarTodas().find(
        (categoria) => categoria.tipo === tipo && CategoriaRepository.normalizarNome(categoria.nome) === nomeNormalizado,
      ) || null
    );
  }

  atualizar(id, dados) {
    let categoriaAtualizada = null;
    const categorias = this.listarTodas().map((categoria) => {
      if (categoria.id !== id) {
        return categoria;
      }

      categoriaAtualizada = {
        ...categoria,
        ...dados,
        id: categoria.id,
        padrao: categoria.padrao,
      };

      return categoriaAtualizada;
    });

    this.salvarTodas(categorias);
    return categoriaAtualizada;
  }

  remover(id) {
    const categoriasAtualizadas = this.listarTodas().filter((categoria) => categoria.id !== id);
    this.salvarTodas(categoriasAtualizadas);
  }

  salvarTodas(categorias) {
    this.storage.setItem(storageKey, JSON.stringify(categorias));
  }

  static criarId() {
    if (globalThis.crypto && typeof globalThis.crypto.randomUUID === "function") {
      return globalThis.crypto.randomUUID();
    }

    return `cat-${Date.now()}-${Math.random().toString(16).slice(2)}`;
  }

  static normalizarNome(nome) {
    return String(nome || "").trim().toLowerCase();
  }
}
