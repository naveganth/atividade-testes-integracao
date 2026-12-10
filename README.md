# Estoque Simples - teste de integracao

Atividade de pesquisa aplicada da disciplina de Engenharia de Software (prof. Jonathas Walbert).

O projeto e uma API pequena de estoque usada para demonstrar **teste de integracao**. Diferente de um teste unitario, o teste sobe a aplicacao Express e usa um banco SQLite real em arquivo. O teste verifica se o pedido foi gravado e se o estoque foi atualizado na mesma transacao.

## Requisitos

- Node.js 24 ou superior (o projeto usa o modulo `node:sqlite`)
- npm

## Instalacao

```bash
npm install
```

## Executar os testes

```bash
npm test
```

## O que o teste cobre

| Cenario | Entrada | Resultado esperado |
| ------- | ------- | ------------------ |
| Pedido valido | produto com estoque 10, pedido de 3 | status 201, total 75, estoque 7 e pedido gravado |
| Estoque insuficiente | produto com estoque 2, pedido de 5 | status 409, estoque 2 e nenhum pedido gravado |
| Falha no meio da transacao | erro simulado no update do estoque | status 500, estoque intacto e nenhum pedido gravado |

## Estrutura

```
src/
  app.js                       rotas da API e transacao do pedido
  db.js                        conexao e criacao das tabelas
tests/
  pedidos.integracao.test.js   testes de integracao
```

## API

| Metodo | Rota | Funcao |
| ------ | ---- | ------ |
| POST | `/produtos` | cadastra um produto com nome, preco e estoque |
| GET | `/produtos/:id` | consulta um produto |
| POST | `/pedidos` | cria um pedido e baixa o estoque |

Exemplo de pedido:

```json
{
  "produtoId": 1,
  "quantidade": 3
}
```

O relatorio e as evidencias da atividade ficam fora do repositorio, na pasta `docs` local.

O repositorio fica em https://github.com/naveganth/atividade-testes-integracao
