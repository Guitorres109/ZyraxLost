const { ready, query, run, get } = require('../database/sqlite');
const Usuario = require('./usuario');
const itemEncontrado = require('./itemEncontrado')
const itemPerdido = require('./itemPerdido')
const { deleteImage } = require("../middlewares/upload");

// =====================
// FORMATAR
// =====================
async function formatar(row) {
  if (!row) return null;
  const item_perdido = await itemPerdido.findById(row.item_perdido_id)
  const item_encontrado = await itemEncontrado.findById(row.item_encontrado_id)

  return {
    _id: row.id,
    id: row.id,
    item_perdido_id: item_perdido,
    item_encontrado_id: item_encontrado,
    pessoa_perdeu: row.pessoa_perdeu,
    pessoa_encontrou: row.pessoa_encontrou,
    data_devolucao: row.data_devolucao,
    observacao: row.observacao,
    createdAt: row.created_at,
  };
}


// =====================
// MODEL NOTÍCIAS
// =====================
const itemDevolvido = {

  // ---------------------
  // LISTAR TODAS
  // ---------------------
  async findAll() {
    await ready;

    const rows = query(
      'SELECT * FROM itens_devolvidos ORDER BY data_devolucao DESC'
    );

    return Promise.all(rows.map(formatar));
  },


  // ---------------------
  // BUSCAR POR ID
  // ---------------------
  async findById(id) {
    await ready;

    const row = get(
      'SELECT * FROM itens_devolvidos WHERE id = ?',
      [id]
    );

    return formatar(row);
  },


  // ---------------------
  // CREATE
  // ---------------------
  async create({ item_perdido_id, item_encontrado_id, pessoa_retirou_username, pessoa_perdeu_username, pessoa_encontrou_id,  observacao }) {
    await ready;

    const pessoa_perdeu = await Usuario.findByUsername(pessoa_perdeu_username)
    const pessoa_perdeu_id = pessoa_perdeu.id
    const pessoa_retirou = await Usuario.findByUsername(pessoa_retirou_username)
    const pessoa_retirou_id = pessoa_retirou.id

    const info = run(
      `INSERT INTO itens_devolvidos
      (item_perdido_id, item_encontrado_id, pessoa_retirou_id, pessoa_perdeu_id, pessoa_encontrou_id, data_devolucao, observacao)
      VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        item_perdido_id,
        item_encontrado_id,
        pessoa_retirou_id,
        pessoa_perdeu_id,
        pessoa_encontrou_id,
        new Date().toISOString(),
        observacao
      ]
    );

    run(
      `UPDATE itens_perdidos SET encontrado = ? WHERE id = ? `,
      [1 , item_perdido_id]
    )

    run(
      `UPDATE itens_encontrados SET devolvido = ? WHERE id = ? `,
      [1 , item_encontrado_id]
    )

    run(
      `UPDATE localizacao_itens SET disponivel = ? WHERE item_id = ? AND area_item = ? `,
      [0, item_perdido_id, "Perdidos"]
    )

    run(
      `UPDATE localizacao_itens SET disponivel = ? WHERE item_id = ? AND area_item = ? `,
      [0, item_encontrado_id, "Encontrados"]
    )

    const id = info.lastInsertRowid;

    return this.findById(id)
  },


  // ---------------------
  // UPDATE
  // ---------------------
  async update(id, { titulo, previa, conteudo, imagem, usuarioId }) {
    await ready;

    const atual = get(
      "SELECT * FROM noticias WHERE id = ?",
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

    const itemDevolvido = await this.findById(id)
    if (!itemDevolvido) return false

    run(
      'DELETE FROM itens_devolvidos WHERE id = ?',
      [id]
    );

    return true;
  }
};

module.exports = itemDevolvido;  