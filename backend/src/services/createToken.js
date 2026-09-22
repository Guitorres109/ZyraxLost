const crypto = require("crypto");
const { ready, query, run, get } = require('../database/sqlite');

async function createToken(itemEncontrado) {

  const rows = await query(
    "SELECT token_retirada FROM itens_encontrados WHERE id = ?",
    [itemEncontrado.id]
  );

  if (rows.length > 0 && rows[0].token_retirada) {
    return rows[0].token_retirada;
  }

const token = crypto.randomBytes(3).toString("hex").toUpperCase();

  await run(
    `UPDATE itens_encontrados
     SET token_retirada = ?
     WHERE id = ?`,
    [token, itemEncontrado.id]
  );

  return token;
}

module.exports = createToken;
