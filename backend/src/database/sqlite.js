const initSqlJs = require('sql.js');
const fs        = require('fs');
const path      = require('path');

// Conectar ao Banco
const DB_PATH = process.env.DB_PATH
  || path.join(__dirname, '..', '..', 'database.db');

const state = { db: null };

const ready = (async () => {
  const SQL = await initSqlJs();

  if (fs.existsSync(DB_PATH)) {
    const fileBuffer = fs.readFileSync(DB_PATH);
    state.db = new SQL.Database(fileBuffer);
  } else {
    state.db = new SQL.Database();
  }

  const db = state.db;

  // Ativar FK
  db.run('PRAGMA foreign_keys = ON');

  // usuarios
  db.run(`
    CREATE TABLE IF NOT EXISTS usuarios (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      nome        TEXT    NOT NULL,
      email       TEXT    NOT NULL UNIQUE,
      senha       TEXT    NOT NULL,
      perfil      TEXT    NOT NULL DEFAULT 'administrativo',
      foto        TEXT    NOT NULL DEFAULT 'default.png',  
      ativo       INTEGER NOT NULL DEFAULT 1,
      created_at  TEXT    NOT NULL DEFAULT (datetime('now')),
      updated_at  TEXT    NOT NULL DEFAULT (datetime('now'))
    )
  `);

  // clientes
  db.run(`
    CREATE TABLE IF NOT EXISTS itens_perdidos (
      id          INTEGER PRIMARY KEY AUTOINCREMENT,
      pessoa_perdeu TEXT NOT NULL,
      titulo      TEXT    NOT NULL,  
      categoria   TEXT    NOT NULL,
      descricao     TEXT    NOT NULL,
      local        TEXT,
      data_perda    TEXT,
      foto  TEXT,
      status TEXT DEFAULT 'ATIVO',
      created_at  TEXT    NOT NULL DEFAULT (datetime('now')))
  `);

  // produtos
  db.run(`
    CREATE TABLE IF NOT EXISTS itens_encontrados (
      id           INTEGER PRIMARY KEY AUTOINCREMENT,
      pessoa_encontrou TEXT NOT NULL,
      titulo       TEXT    NOT NULL,
      categoria       TEXT    NOT NULL,
      descricao     TEXT    NOT NULL,
      local     TEXT,
      data_encontro     TEXT,
      foto          TEXT,
      status TEXT DEFAULT 'ATIVO',
      created_at   TEXT    NOT NULL DEFAULT (datetime('now')))
  `);

  // ordens
  db.run(`
    CREATE TABLE IF NOT EXISTS itens_devolvidos (
        id INTEGER PRIMARY KEY AUTOINCREMENT,

        item_perdido_id INTEGER NOT NULL,
        item_encontrado_id INTEGER NOT NULL,

        pessoa_perdeu TEXT NOT NULL,
        pessoa_encontrou TEXT NOT NULL,

        data_devolucao TEXT,

        observacao TEXT,

        created_at   TEXT    NOT NULL DEFAULT (datetime('now')),

        FOREIGN KEY(item_perdido_id)
        REFERENCES itens_perdidos(id),

        FOREIGN KEY(item_encontrado_id)
        REFERENCES itens_encontrados(id)

    );
  `);

  salvar();

  console.log('SQLite (sql.js) conectado:', DB_PATH);
  return db;
})();

// salvar DB
function salvar() {
  if (!state.db) return;
  const data = state.db.export();
  fs.writeFileSync(DB_PATH, Buffer.from(data));
}

// SELECT
function query(sql, params = []) {
  const stmt = state.db.prepare(sql);
  const results = [];
  stmt.bind(params);

  while (stmt.step()) {
    results.push(stmt.getAsObject());
  }

  stmt.free();
  return results;
}

// INSERT/UPDATE/DELETE
function run(sql, params = []) {
  state.db.run(sql, params);
  const meta = query('SELECT last_insert_rowid() as id, changes() as changes');
  salvar();

  return {
    lastInsertRowid: meta[0]?.id,
    changes: meta[0]?.changes,
  };
}

// SELECT único
function get(sql, params = []) {
  const rows = query(sql, params);
  return rows[0] || null;
}

module.exports = { ready, query, run, get, salvar };