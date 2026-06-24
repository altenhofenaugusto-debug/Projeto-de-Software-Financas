export class FinanceiroCalculator {
  static calcularSaldoGeral(lancamentos) {
    const totais = lancamentos.reduce(
      (resultado, lancamento) => {
        if (lancamento.tipo === "receita") {
          resultado.totalReceitas += lancamento.valor;
        }

        if (lancamento.tipo === "despesa") {
          resultado.totalDespesas += lancamento.valor;
        }

        if (lancamento.tipo === "investimento") {
          resultado.totalInvestimentos += lancamento.valor;
        }

        return resultado;
      },
      {
        totalReceitas: 0,
        totalDespesas: 0,
        totalInvestimentos: 0,
        saldoGeral: 0,
      },
    );

    totais.saldoGeral = totais.totalReceitas + totais.totalInvestimentos - totais.totalDespesas;

    return totais;
  }

  static gerarResumoMensal(lancamentos) {
    const resumoPorMes = lancamentos.reduce((resultado, lancamento) => {
      const mes = lancamento.data.slice(0, 7);

      if (!resultado[mes]) {
        resultado[mes] = {
          mes,
          totalReceitas: 0,
          totalDespesas: 0,
          totalInvestimentos: 0,
          saldo: 0,
        };
      }

      if (lancamento.tipo === "receita") {
        resultado[mes].totalReceitas += lancamento.valor;
      }

      if (lancamento.tipo === "despesa") {
        resultado[mes].totalDespesas += lancamento.valor;
      }

      if (lancamento.tipo === "investimento") {
        resultado[mes].totalInvestimentos += lancamento.valor;
      }

      resultado[mes].saldo =
        resultado[mes].totalReceitas + resultado[mes].totalInvestimentos - resultado[mes].totalDespesas;

      return resultado;
    }, {});

    return Object.values(resumoPorMes).sort((a, b) => a.mes.localeCompare(b.mes));
  }

  static gerarResumoPorCategoria(lancamentos, categorias = []) {
    const categoriasPorId = FinanceiroCalculator.mapearCategoriasPorId(categorias);

    const resumoPorCategoria = lancamentos.reduce((resultado, lancamento) => {
      const categoria = categoriasPorId.get(lancamento.categoriaId);
      const categoriaId = lancamento.categoriaId || "categoria-nao-encontrada";
      const categoriaNome = categoria ? categoria.nome : "Categoria n\u00e3o encontrada";

      if (!resultado[categoriaId]) {
        resultado[categoriaId] = {
          categoriaId,
          categoriaNome,
          totalReceitas: 0,
          totalDespesas: 0,
          totalInvestimentos: 0,
          total: 0,
        };
      }

      if (lancamento.tipo === "receita") {
        resultado[categoriaId].totalReceitas += lancamento.valor;
      }

      if (lancamento.tipo === "despesa") {
        resultado[categoriaId].totalDespesas += lancamento.valor;
      }

      if (lancamento.tipo === "investimento") {
        resultado[categoriaId].totalInvestimentos += lancamento.valor;
      }

      resultado[categoriaId].total =
        resultado[categoriaId].totalReceitas +
        resultado[categoriaId].totalInvestimentos -
        resultado[categoriaId].totalDespesas;

      return resultado;
    }, {});

    return Object.values(resumoPorCategoria).sort((a, b) => a.categoriaNome.localeCompare(b.categoriaNome));
  }

  static gerarRelatorioGeral(lancamentos) {
    const totais = lancamentos.reduce(
      (resultado, lancamento) => {
        if (lancamento.tipo === "receita") {
          resultado.totalReceitas += lancamento.valor;
        }

        if (lancamento.tipo === "despesa") {
          resultado.totalDespesas += lancamento.valor;
        }

        if (lancamento.tipo === "investimento") {
          resultado.totalInvestimentos += lancamento.valor;
        }

        return resultado;
      },
      {
        totalReceitas: 0,
        totalDespesas: 0,
        totalInvestimentos: 0,
      },
    );

    const dinheiroEntrou = totais.totalReceitas;
    const dinheiroSaiu = totais.totalDespesas + totais.totalInvestimentos;
    const saldoFinal = dinheiroEntrou - dinheiroSaiu;

    return {
      ...totais,
      dinheiroEntrou,
      dinheiroSaiu,
      saldoFinal,
      situacao: FinanceiroCalculator.definirSituacao(saldoFinal),
    };
  }

  static gerarRelatorioPorTipo(lancamentos, tipo, categorias = []) {
    const categoriasPorId = FinanceiroCalculator.mapearCategoriasPorId(categorias);

    const categoriasAgrupadas = lancamentos
      .filter((lancamento) => lancamento.tipo === tipo)
      .reduce((resultado, lancamento) => {
        const categoria = categoriasPorId.get(lancamento.categoriaId);
        const categoriaId = lancamento.categoriaId || "categoria-nao-encontrada";
        const categoriaNome = categoria ? categoria.nome : "Categoria n\u00e3o encontrada";

        if (!resultado[categoriaId]) {
          resultado[categoriaId] = {
            categoriaId,
            categoriaNome,
            tipo,
            total: 0,
          };
        }

        resultado[categoriaId].total += lancamento.valor;
        return resultado;
      }, {});

    const categoriasOrdenadas = Object.values(categoriasAgrupadas).sort((a, b) => b.total - a.total);
    const total = categoriasOrdenadas.reduce((soma, categoria) => soma + categoria.total, 0);

    return {
      tipo,
      total,
      categorias: categoriasOrdenadas,
      maiorCategoria: categoriasOrdenadas[0] || null,
    };
  }

  static definirSituacao(saldoFinal) {
    if (saldoFinal > 0) {
      return "positivo";
    }

    if (saldoFinal < 0) {
      return "negativo";
    }

    return "neutro";
  }

  static mapearCategoriasPorId(categorias) {
    return new Map(categorias.map((categoria) => [categoria.id, categoria]));
  }
}
