# Controle Financeiro Pessoal

Sistema web simples para cadastrar, listar, remover e resumir lancamentos financeiros.

O objetivo principal do projeto e demonstrar o uso real dos padroes Factory Method e Facade em uma aplicacao pequena e funcional.

## Como rodar

Use um servidor estatico, porque o projeto utiliza JavaScript Modules.

```bash
python -m http.server 8080
```

Depois acesse:

```text
http://localhost:8080
```

O gerenciamento de categorias fica em:

```text
http://localhost:8080/categorias.html
```

A tela de relatorios fica em:

```text
http://localhost:8080/relatorios.html
```

Em Windows, se `python` nao estiver configurado, tente:

```bash
py -m http.server 8080
```

Se preferir usar o script do projeto:

```bash
npm run serve
```

## Categorias por tipo

O campo de categoria do lancamento agora e um select. Ele muda conforme o tipo selecionado:

- Receita mostra apenas categorias de receita.
- Despesa mostra apenas categorias de despesa.
- Investimento mostra apenas categorias de investimento.

As categorias padrao sao criadas automaticamente no primeiro uso, sem duplicar itens ja existentes. O usuario tambem pode criar, editar e excluir categorias pela pagina `categorias.html`, acessivel pelo botao `Categorias` no topo da tela principal.

Cada lancamento salva `categoriaId`, nao o nome da categoria. A listagem busca o nome atual da categoria pela Facade, entao uma alteracao de nome aparece automaticamente nos lancamentos vinculados.

Regras importantes:

- Nao permite categoria sem nome ou sem tipo.
- Nao permite nome duplicado dentro do mesmo tipo.
- Permite o mesmo nome em tipos diferentes.
- Nao exclui categoria que esteja em uso por algum lancamento.
- Nao permite alterar o tipo de uma categoria em uso; nesse caso, apenas o nome pode ser alterado.

## Design Patterns usados

Factory Method:
Usado em `src/domain/factories/LancamentoFactory.js` para criar `Receita`, `Despesa` ou `Investimento` sem espalhar `new Receita()`, `new Despesa()` ou `new Investimento()` pela tela.

Facade:
Usado em `src/application/facades/FinanceiroFacade.js` para centralizar as operacoes principais. A interface chama a Facade, e a Facade usa internamente Factory, Repository e um servico simples de calculo. As operacoes de categoria e relatorio tambem passam pela Facade.

## Organizacao dos calculos

Os calculos financeiros ficam em `src/application/services/FinanceiroCalculator.js`.

Esse arquivo centraliza:

- Saldo geral da tela principal.
- Resumo mensal.
- Resumo por categoria.
- Resumo geral dos relatorios.
- Agrupamentos por tipo e categoria para graficos.

Ele e apenas um servico de calculo comum, sem representar um Design Pattern adicional.

## Relatorios financeiros

A tela `relatorios.html` apresenta:

- Resumo geral com receitas, despesas, investimentos, entradas, saidas, saldo final e situacao.
- Grafico geral comparando entradas, saidas e saldo.
- Graficos por categoria para receitas, despesas e investimentos.
- Descricoes automaticas simples baseadas no saldo final e na categoria com maior valor por tipo.

Nos relatorios, o saldo final usa a regra:

```text
receitas - despesas - investimentos
```

Ou seja, dinheiro que entrou considera receitas, e dinheiro que saiu considera despesas mais investimentos.

## Fluxos resumidos

Cadastro de lancamento:

1. A tela envia os dados para `FinanceiroFacade.registrarLancamento(dados)`.
2. A Facade chama `LancamentoFactory.criarLancamento(dados)`.
3. A Factory cria o objeto correto: receita, despesa ou investimento.
4. A Facade valida se `categoriaId` existe e pertence ao tipo do lancamento.
5. A Facade salva o lancamento com `LancamentoRepository`.
6. A tela atualiza lista e resumo financeiro.

Cadastro de categoria:

1. A tela chama `FinanceiroFacade.criarCategoria(dados)`.
2. A Facade valida nome, tipo e duplicidade dentro do mesmo tipo.
3. O `CategoriaRepository` salva no `localStorage`.
4. A pagina de categorias atualiza a lista. Ao voltar para a tela principal, o select de lancamento carrega a lista atualizada.

Exclusao de categoria:

1. A tela chama `FinanceiroFacade.excluirCategoria(id)`.
2. A Facade verifica se existe lancamento usando aquele `categoriaId`.
3. Se estiver em uso, a exclusao e bloqueada.
4. Se nao estiver em uso, o `CategoriaRepository` remove a categoria.

Relatorios:

1. A tela chama `FinanceiroFacade.gerarDadosGraficosRelatorios()`.
2. A Facade busca lancamentos e categorias.
3. O servico de calculo gera o resumo geral e os agrupamentos por tipo/categoria.
4. A tela renderiza graficos simples com HTML/CSS usando os dados retornados.

## Cenarios manuais

1. Abra a tela principal e confirme que o CRUD de categorias nao aparece nela.
2. Clique em `Categorias` e confirme que a pagina de gerenciamento abre.
3. Volte para a tela principal, selecione Despesa e confira se aparecem apenas categorias de despesa.
4. Selecione Receita e confira se aparecem apenas categorias de receita.
5. Selecione Investimento e confira se aparecem apenas categorias de investimento.
6. Crie uma categoria personalizada em Despesa na pagina de categorias.
7. Confirme que ela aparece no select de Despesa e nao aparece no de Receita.
8. Tente criar categoria duplicada no mesmo tipo; o sistema deve impedir.
9. Crie uma categoria com o mesmo nome em outro tipo; o sistema deve permitir.
10. Cadastre um lancamento usando uma categoria.
11. Edite o nome dessa categoria e confirme que a listagem mostra o novo nome.
12. Tente excluir uma categoria em uso; o sistema deve bloquear.
13. Exclua uma categoria sem lancamentos; o sistema deve permitir.
14. Verifique o resumo por categoria agrupando por `categoriaId`.
15. Recarregue a pagina e confirme que lancamentos e categorias continuam salvos.
16. Clique em `Relatorios` e confirme que a tela de relatorios abre.
17. Cadastre receita de R$ 3000, despesa de R$ 1800 e investimento de R$ 500.
18. Confirme entradas de R$ 3000, saidas de R$ 2300, saldo final de R$ 700 e situacao positiva.
19. Remova a receita e confirme que a situacao fica negativa.
20. Teste a tela sem lancamentos e confirme a mensagem amigavel.
