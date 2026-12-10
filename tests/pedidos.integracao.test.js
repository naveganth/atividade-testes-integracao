import { test, expect, beforeEach, afterEach } from "vitest";
import request from "supertest";
import { Database } from "node:sqlite";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { abrirBanco } from "../src/db.js";
import { criarApp } from "../src/app.js";

let pasta;
let caminhoBanco;
let db;
let app;

beforeEach(() => {
  pasta = mkdtempSync(join(tmpdir(), "estoque-integracao-"));
  caminhoBanco = join(pasta, "teste.db");
  db = abrirBanco(caminhoBanco);
  app = criarApp(db);
});

afterEach(() => {
  db.close();
  rmSync(pasta, { recursive: true, force: true });
});

function consultarBanco(produtoId) {
  const conexao = new Database(caminhoBanco);
  const produto = conexao
    .prepare("SELECT * FROM produtos WHERE id = ?")
    .get(produtoId);
  const pedidos = conexao.prepare("SELECT * FROM pedidos").all();
  conexao.close();

  return { produto, pedidos };
}

// cenario positivo
test("cria o pedido e baixa o estoque no banco", async () => {
  const produto = await request(app)
    .post("/produtos")
    .send({ nome: "Caneca", preco: 25, estoque: 10 });

  expect(produto.status).toBe(201);

  const pedido = await request(app)
    .post("/pedidos")
    .send({ produtoId: produto.body.id, quantidade: 3 });

  expect(pedido.status).toBe(201);
  expect(pedido.body.total).toBe(75);

  const resposta = await request(app).get(`/produtos/${produto.body.id}`);
  expect(resposta.body.estoque).toBe(7);

  const banco = consultarBanco(produto.body.id);
  expect(banco.produto.estoque).toBe(7);
  expect(banco.pedidos.length).toBe(1);
  expect(banco.pedidos[0].quantidade).toBe(3);
});

// cenario de falha por falta de estoque
test("recusa pedido sem estoque e nao altera o banco", async () => {
  const produto = await request(app)
    .post("/produtos")
    .send({ nome: "Caneca", preco: 25, estoque: 2 });

  const pedido = await request(app)
    .post("/pedidos")
    .send({ produtoId: produto.body.id, quantidade: 5 });

  expect(pedido.status).toBe(409);
  expect(pedido.body.erro).toBe("estoque insuficiente");

  const banco = consultarBanco(produto.body.id);
  expect(banco.produto.estoque).toBe(2);
  expect(banco.pedidos.length).toBe(0);
});

// cenario de falha no meio da transacao
test("desfaz o pedido quando a atualizacao do estoque falha", async () => {
  const produto = await request(app)
    .post("/produtos")
    .send({ nome: "Caneca", preco: 25, estoque: 5 });

  db.exec(`
    CREATE TRIGGER falha_estoque
    BEFORE UPDATE ON produtos
    BEGIN
      SELECT RAISE(ABORT, 'falha simulada');
    END;
  `);

  const pedido = await request(app)
    .post("/pedidos")
    .send({ produtoId: produto.body.id, quantidade: 1 });

  expect(pedido.status).toBe(500);

  const banco = consultarBanco(produto.body.id);
  expect(banco.produto.estoque).toBe(5);
  expect(banco.pedidos.length).toBe(0);
});
