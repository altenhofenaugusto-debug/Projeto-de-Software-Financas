# Controle Financeiro Pessoal

Aplicação web para organização de finanças pessoais. Permite registrar receitas, despesas e investimentos, organizar os lançamentos por categoria e consultar relatórios consolidados.

O projeto foi desenvolvido em **HTML, CSS e JavaScript puro**, utilizando **JavaScript Modules**, `localStorage` e os padrões de projeto **Factory Method** e **Facade**.

## Funcionalidades

- Cadastro de lançamentos financeiros de três tipos: **receita**, **despesa** e **investimento**;
- Registro de descrição, valor, categoria e data;
- Listagem e remoção de lançamentos;
- Exibição de resumo financeiro e saldo geral;
- Categorias separadas por tipo de lançamento;
- Criação, edição e exclusão de categorias em tela própria;
- Categorias padrão criadas automaticamente no primeiro uso;
- Bloqueio de categorias duplicadas dentro do mesmo tipo;
- Proteção contra exclusão de categorias vinculadas a lançamentos;
- Relatório geral de entradas, saídas, saldo e situação financeira;
- Relatórios por categoria para receitas, despesas e investimentos;
- Gráficos construídos com HTML e CSS;
- Persistência de dados no navegador com `localStorage`.

## Tecnologias utilizadas

- HTML5;
- CSS3;
- JavaScript ES Modules;
- `localStorage`;
- Python HTTP Server, apenas para servir os arquivos localmente.

O projeto não depende de bibliotecas ou frameworks externos.

## Como executar

Clone o repositório e acesse a pasta da aplicação:

```bash
git clone https://github.com/altenhofenaugusto-debug/Projeto-de-Software-Financas.git
cd Projeto-de-Software-Financas/Financas
```

Inicie um servidor estático:

```bash
npm run serve
```

Ou execute diretamente com Python:

```bash
python -m http.server 8080
```

No Windows, quando `python` não estiver disponível como comando:

```bash
py -m http.server 8080
```

Em seguida, abra no navegador:

```text
http://localhost:8080
```

### Páginas disponíveis

| Página | Endereço | Finalidade |
|---|---|---|
| Lançamentos | `http://localhost:8080` | Cadastro, listagem e resumo financeiro. |
| Categorias | `http://localhost:8080/categorias.html` | Gerenciamento de categorias. |
| Relatórios | `http://localhost:8080/relatorios.html` | Indicadores, gráficos e análises consolidadas. |

> O projeto deve ser executado por um servidor local. Abrir o arquivo `index.html` diretamente pode impedir o carregamento dos módulos JavaScript pelo navegador.

## Regras de negócio

- Todo lançamento deve possuir tipo, descrição, valor maior que zero, categoria e data válida;
- A categoria selecionada deve pertencer ao mesmo tipo do lançamento;
- Não é permitido criar duas categorias com o mesmo nome e o mesmo tipo;
- É permitido usar o mesmo nome de categoria em tipos diferentes;
- Categorias vinculadas a lançamentos não podem ser removidas;
- O tipo de uma categoria em uso não pode ser alterado;
- Ao renomear uma categoria, os lançamentos vinculados passam a exibir o novo nome automaticamente;
- Nos relatórios, investimentos são considerados saídas financeiras.

## Arquitetura do projeto

```text
Financas/
├── assets/                         # Recursos estáticos
├── src/
│   ├── application/
│   │   ├── facades/                # Ponto central de acesso às funcionalidades
│   │   └── services/               # Cálculos e geração de dados financeiros
│   ├── domain/
│   │   ├── factories/              # Criação dos tipos de lançamento
│   │   └── lancamentos/            # Entidades Receita, Despesa e Investimento
│   ├── infrastructure/
│   │   └── repositories/           # Persistência no localStorage
│   └── presentation/               # Manipulação das telas e eventos do DOM
├── index.html                      # Tela principal
├── categorias.html                 # Tela de categorias
├── relatorios.html                 # Tela de relatórios
├── styles.css                      # Estilos compartilhados
└── package.json                    # Script de execução local
```

A organização separa responsabilidades entre interface, regras de negócio, persistência e serviços de cálculo.

## Padrões de projeto aplicados

### Factory Method

O `LancamentoFactory` concentra a validação dos dados e a criação do objeto correto para cada tipo de lançamento:

- `Receita`;
- `Despesa`;
- `Investimento`.

Com isso, a camada de interface não precisa conhecer as classes concretas nem instanciá-las diretamente.

```javascript
const lancamento = LancamentoFactory.criarLancamento(dados);
```

### Facade

A classe `FinanceiroFacade` funciona como porta de entrada para a interface. Ela centraliza as operações de lançamentos, categorias, relatórios, validações e cálculos, evitando que a camada de apresentação acesse diretamente repositórios e serviços internos.

```javascript
const facade = new FinanceiroFacade();
facade.registrarLancamento(dados);
```

### Serviço de cálculo

O `FinanceiroCalculator` concentra os cálculos utilizados no resumo da tela principal e nos relatórios, incluindo totais por tipo, agrupamentos por categoria, entradas, saídas, saldo final e situação financeira.

## Fluxo principal

1. O usuário informa os dados de um lançamento na tela principal;
2. A camada de apresentação envia os dados para `FinanceiroFacade`;
3. A Facade solicita à `LancamentoFactory` a validação e criação do lançamento;
4. A Facade valida a compatibilidade entre a categoria e o tipo selecionado;
5. O `LancamentoRepository` persiste os dados no `localStorage`;
6. A interface atualiza a lista, os resumos e os relatórios.

## Persistência dos dados

Os dados são armazenados localmente no navegador. Portanto:

- Os lançamentos e as categorias permanecem após recarregar a página;
- Os dados não são compartilhados entre navegadores ou dispositivos;
- Limpar os dados do navegador remove os registros salvos pela aplicação.

## Autor

Augusto Altenhofen e Tainara Klaus
