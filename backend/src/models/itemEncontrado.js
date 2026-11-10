const { ready, query, run, get } = require('../database/sqlite');
const Usuario = require('./usuario');
const { deleteImage } = require("../middlewares/upload");
const { deleteLocalizacao, createLocalizacao } = require('../services/localizacaoService');

// =====================
// FORMATAR
// =====================
async function formatar(row) {
  if (!row) return null;
  const userId = row.pessoa_encontrou_id
  const pessoa_encontrou = await Usuario.findById(userId, true);
  const localizacao = query( 'SELECT * FROM localizacao_itens WHERE item_id = ? AND area_item = ?', [row.id, "Encontrados"]);

  return {
    _id: row.id,
    id: row.id,
    pessoa_encontrou: pessoa_encontrou,
    titulo: row.titulo,
    categoria: row.categoria,
    descricao:  row.descricao,
    local: localizacao[0]?.zona_nome ?? null,
    data_encontro: row.data_encontro,
    foto: row.foto,
    createdAt: row.created_at,
  };
}


// =====================
// MODEL NOTÍCIAS
// =====================
const itemEncontrado = {

  // ---------------------
  // LISTAR TODAS
  // ---------------------
  async findAll() {
    await ready;

    const rows = query(
      'SELECT * FROM itens_encontrados WHERE devolvido = 0'
    );

    return Promise.all(rows.map(formatar));
  },

  async findAllAnalytics() {
    await ready;

    const rows = query(
      'SELECT * FROM itens_encontrados'
    );

    return Promise.all(rows.map(formatar));
  },


  // ---------------------
  // BUSCAR POR ID
  // ---------------------
  async findById(id) {
    await ready;

    const row = get(
      'SELECT * FROM itens_encontrados WHERE id = ? AND devolvido = 0',
      [id]
    );

    return formatar(row);
  },

  async findDevolvido(id) {
    await ready;

    const row = get(
      'SELECT * FROM itens_encontrados WHERE id = ?',
      [id]
    );

    return formatar(row);
  },

  async findByName(name) {
    await ready;

    const row = get(
      'SELECT * FROM itens_encontrados WHERE LOWER(titulo) = LOWER(?) AND devolvido = 0',
      [name]
    );

    return formatar(row);
  },

  async getToken(id) {
    const rows = await query(
      `SELECT token_retirada
      FROM itens_encontrados
      WHERE id = ?`,
      [id]
    );

    if (!rows || rows.length === 0) {
      return null;
    }

    return rows[0].token_retirada;
  },

  async findByToken(token) {
    await ready;

    const row = get(
      `
        SELECT *
        FROM itens_encontrados
        WHERE token_retirada = ?
        LIMIT 1
      `,
      [token]
    );

    if (!row) {
      return null;
    }

    return formatar(row);
  },




  // ---------------------
  // CREATE
  // ---------------------
  async create({ pessoa_encontrou_id, titulo, categoria = '', descricao = '', localizacao_x, localizacao_y,
    zona_id, zona_nome, tipo_localizacao, data_encontro, foto }) {
    await ready;

    const fotoFinal = foto || 'itens-encontrados/default.svg';

    const info = run(
      `INSERT INTO itens_encontrados
      (pessoa_encontrou_id, titulo, categoria, descricao, data_encontro, foto)
      VALUES (?, ?, ?, ?, ?, ?)`,
      [
        pessoa_encontrou_id,
        titulo,
        categoria.trim(),
        descricao.trim(),
        data_encontro,
        fotoFinal,
      ]
    );

    const id = info.lastInsertRowid;
    
    await createLocalizacao(id, "Encontrados", localizacao_x, localizacao_y, zona_id, zona_nome, tipo_localizacao);

    await Usuario.setCoins(50, pessoa_encontrou_id, "somar");

    return this.findById(id);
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

    const itemEncontrado = await this.findById(id)
    if (!itemEncontrado) return false

    run(
      'DELETE FROM itens_encontrados WHERE id = ?',
      [id]
    );

    await deleteLocalizacao(id, "Encontrados");

    return true;
  }
};

module.exports = itemEncontrado;  