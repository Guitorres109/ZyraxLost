const { ready, query, run, get } = require('../database/sqlite');
const Usuario = require('./usuario');

// =====================
// FORMATAR
// =====================
async function formatar(row) {
  if (!row) return null;

  return {
    _id: row.id,
    id: row.id,
    nome: row.nome,
    docentes: row.docentes,
  };
}


// =====================
// MODEL NOTÍCIAS
// =====================
const turmas = {

  // ---------------------
  // LISTAR TODAS
  // ---------------------
  async findAll() {
    await ready;

    const rows = query(
      'SELECT * FROM turmas'
    );

    return Promise.all(rows.map(formatar));
  },


  // ---------------------
  // BUSCAR POR ID
  // ---------------------
  async findById(id) {
    await ready;

    const row = get(
      'SELECT * FROM turmas WHERE id = ?',
      [id]
    );

    return formatar(row);
  },

  async findByName(name) {
    await ready;

    const row = get(
      'SELECT * FROM turmas WHERE LOWER(titulo) = LOWER(?)',
      [name]
    );

    return formatar(row);
  },


  // ---------------------
  // CREATE
  // ---------------------
  async create({ nome, docentes }) {
    await ready;
    
    const info = run(
      `INSERT INTO turmas
      (nome, docentes)
      VALUES (?, ?)`,
      [
        nome, docentes
      ]
    );

    const id = info.lastInsertRowid;
    return this.findById(id);
  },


  // ---------------------
  // UPDATE
  // ---------------------
  async update(id, { nome, docentes }) {
    await ready;

    const atual = get(
      "SELECT * FROM turmas WHERE id = ?",
      [id]
    );

    if (!atual) return null;

    const imagemFinal = imagem ?? atual.imagem;

    const caminhoImagem = imagemFinal
      ? imagemFinal.startsWith("noticias/")
        ? imagemFinal
        : `noticias/${imagemFinal}`
      : null;

    if(imagem){
      if (imagem && atual.imagem && atual.imagem !== "noticias/default.svg") {
        deleteImage(atual.imagem);
      }
    }

    const info = run(
      `UPDATE noticias SET
        titulo = ?,
        previa = ?,
        conteudo = ?,
        imagem = ?,
        updated_at = datetime('now')
      WHERE id = ?`,
      [
        titulo ?? atual.titulo,
        previa ?? atual.previa,
        conteudo ?? atual.conteudo,
        caminhoImagem,
        id
      ]
    );

    return this.findById(id);
  },


  // ---------------------
  // DELETE
  // ---------------------
  async delete(id) {
    await ready;

    const turma = await this.findById(id)
    if (!turma) return false

    run(
      'DELETE FROM turmas WHERE id = ?',
      [id]
    );

    return true;
  }
};

module.exports = turmas;  