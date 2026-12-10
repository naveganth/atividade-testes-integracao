import express from "express";

export function criarApp(db) {
  const app = express();
  app.use(express.json());

  app.post("/produtos", (req, res) => {
    const { nome, preco, estoque } = req.body;

    if (!nome || preco <= 0 || estoque < 0) {
      return res.status(400).json({ erro: "dados do produto invalidos" });
    }

    const resultado = db
      .prepare("INSERT INTO produtos (nome, preco, estoque) VALUES (?, ?, ?)")
      .run(nome, preco, estoque);

    res.status(201).json({
      id: Number(resultado.lastInsertRowid),
      nome,
      preco,
      estoque
    });
  });

  app.get("/produtos/:id", (req, res) => {
    const produto = db
      .prepare("SELECT id, nome, preco, estoque FROM produtos WHERE id = ?")
      .get(Number(req.params.id));

    if (!produto) {
      return res.status(404).json({ erro: "produto nao encontrado" });
    }

    res.json(produto);
  });

  app.post("/pedidos", (req, res) => {
    const { produtoId, quantidade } = req.body;

    if (
      !Number.isInteger(produtoId) ||
      !Number.isInteger(quantidade) ||
      quantidade <= 0
    ) {
      return res.status(400).json({ erro: "dados do pedido invalidos" });
    }

    db.exec("BEGIN");

    try {
      const produto = db
        .prepare("SELECT id, preco, estoque FROM produtos WHERE id = ?")
        .get(produtoId);

      if (!produto || produto.estoque < quantidade) {
        db.exec("ROLLBACK");
        return res.status(409).json({ erro: "estoque insuficiente" });
      }

      const total = Number((produto.preco * quantidade).toFixed(2));

      const pedido = db
        .prepare(
          "INSERT INTO pedidos (produto_id, quantidade, total) VALUES (?, ?, ?)"
        )
        .run(produtoId, quantidade, total);

      db.prepare("UPDATE produtos SET estoque = estoque - ? WHERE id = ?")
        .run(quantidade, produtoId);

      db.exec("COMMIT");

      res.status(201).json({
        id: Number(pedido.lastInsertRowid),
        produtoId,
        quantidade,
        total
      });
    } catch (erro) {
      if (db.isTransaction) {
        db.exec("ROLLBACK");
      }

      res.status(500).json({ erro: "erro ao registrar pedido" });
    }
  });

  return app;
}
