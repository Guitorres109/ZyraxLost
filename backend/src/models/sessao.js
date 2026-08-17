const { ready, run, get } = require('../database/sqlite');

const Sessao = {

  async criar({ id, usuarioId, token, expiraEm }) {
    await ready;

    await run(
      `
      INSERT INTO sessoes (
        id,
        usuario_id,
        token,
        expira_em
      )
      VALUES (?, ?, ?, ?)
      `,
      [
        id,
        usuarioId,
        token,
        expiraEm.toISOString()
      ]
    );

    return {
      id,
      usuarioId,
      token,
      expiraEm
    };
  },

  async buscarPorId(id) {
    await ready;

    return await get(
      `
      SELECT *
      FROM sessoes
      WHERE id = ?
      `,
      [id]
    );
  },

  async excluir(id) {
    await ready;

    return await run(
      `
      DELETE FROM sessoes
      WHERE id = ?
      `,
      [id]
    );
  },

  async excluirDoUsuario(usuarioId) {
    await ready;

    return await run(
      `
      DELETE FROM sessoes
      WHERE usuario_id = ?
      `,
      [usuarioId]
    );
  }

};

module.exports = Sessao;