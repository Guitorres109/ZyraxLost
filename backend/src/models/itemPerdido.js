const { ready, query, run, get } = require('../database/sqlite');
const Usuario = require('./usuario');
const { deleteImage } = require("../middlewares/upload");
const { deleteLocalizacao, createLocalizacao } = require('../services/localizacaoService');

// =====================
// FORMATAR
// =====================
async function formatar(row) {
  if (!row) return null;
  const userId = row.pessoa_perdeu_id
  const pessoa_perdeu = await Usuario.findById(userId, true);
  const localizacao = query( 'SELECT * FROM localizacao_itens WHERE item_id = ? AND area_item = ?', [row.id, "Perdidos"]);
  
  return {
    _id: row.id,
    id: row.id,
    pessoa_perdeu: pessoa_perdeu,
    titulo: row.titulo,
    categoria: row.categoria,
    descricao:  row.descricao,
    local: localizacao[0]?.zona_nome ?? null,
    data_perda: row.data_perda,
    foto: row.foto,
    createdAt: row.created_at,
  };
}


// =====================
// MODEL NOTÍCIAS
// =====================
const itemPerdido = {

  // ---------------------
  // LISTAR TODAS
  // ---------------------
  async findAll() {
    await ready;

    const rows = query(
      'SELECT * FROM itens_perdidos WHERE encontrado = 0'
    );

    return Promise.all(rows.map(formatar));
  },

  async findAllAnalytics() {
      await ready;
  
      const rows = query(
        'SELECT * FROM itens_perdidos'
      );
  
      return Promise.all(rows.map(formatar));
    },


  // ---------------------
  // BUSCAR POR ID
  // ---------------------
  async findById(id) {
    await ready;

    const row = get(
      'SELECT * FROM itens_perdidos WHERE id = ? AND encontrado = 0',
      [id]
    );

    return formatar(row);
  },

  async findDevolvido(id) {
    await ready;

    const row = get(
      'SELECT * FROM itens_perdidos WHERE id = ?',
      [id]
    );

    return formatar(row);
  },

  async findByName(name) {
    await ready;

    const row = get(
      'SELECT * FROM itens_perdidos WHERE LOWER(titulo) = LOWER(?) AND encontrado = 0',
      [name]
    );

    return formatar(row);
  },


  // ---------------------
  // CREATE
  // ---------------------
  async create({ pessoa_perdeu_id, titulo, categoria = '', descricao = '', localizacao_x, localizacao_y, zona_id, zona_nome, tipo_localizacao, data_perda, foto }) {
    await ready;

    const fotoFinal = foto || 'noticias/default.svg';

    const info = run(
      `INSERT INTO itens_perdidos
      (pessoa_perdeu_id, titulo, categoria, descricao, data_perda, foto)
      VALUES (?, ?, ?, ?, ?, ?)`,
      [
        pessoa_perdeu_id,
        titulo,
        categoria.trim(),
        descricao.trim(),
        data_perda,
        fotoFinal,
      ]
    );

    const id = info.lastInsertRowid;

    await createLocalizacao(id, "Perdidos", localizacao_x, localizacao_y, zona_id, zona_nome, tipo_localizacao);
    
    await Usuario.setCoins(10, pessoa_perdeu_id, "subtrair");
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

    const itemPerdido = await this.findById(id)
    if (!itemPerdido) return false

    run(
      'DELETE FROM itens_perdidos WHERE id = ?',
      [id]
    );

    await deleteLocalizacao(id, "Perdidos");

    return true;
  }
};

module.exports = itemPerdido;  