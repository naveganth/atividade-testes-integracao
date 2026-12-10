import { Database } from "node:sqlite";

export function abrirBanco(caminho) {
  const db = new Database(caminho);

  db.exec(`
    CREATE TABLE IF NOT EXISTS produtos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      nome TEXT NOT NULL,
      preco REAL NOT NULL,
      estoque INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS pedidos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      produto_id INTEGER NOT NULL,
      quantidade INTEGER NOT NULL,
      total REAL NOT NULL,
      FOREIGN KEY (produto_id) REFERENCES produtos (id)
    );
  `);

  return db;
}
