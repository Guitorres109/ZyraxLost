import { query, ready } from "../database/sqlite.js";

export async function obterLocalizacoes() {
    await ready;

    const rows = await query(`SELECT * FROM localizacao_itens WHERE disponivel = 1`);

    return rows;
}
