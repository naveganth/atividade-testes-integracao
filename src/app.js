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

  return app;
}
