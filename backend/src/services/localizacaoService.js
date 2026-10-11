import { query, ready, run } from "../database/sqlite.js";

export async function obterLocalizacoes() {
    await ready;

    const rows = await query(`SELECT * FROM localizacao_itens WHERE disponivel = 1`);

    return rows;
}

export async function createLocalizacao(item_id, area_item, localizacao_x, localizacao_y, zona_id, zona_nome, tipo_localizacao) {
    await ready;

    run(`
        INSERT INTO localizacao_itens
        (item_id, area_item, x, y, zona_id, zona_nome,tipo)
        VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [
          item_id,
          area_item,
          localizacao_x,
          localizacao_y,
          zona_id,
          zona_nome,
          tipo_localizacao
        ]
    )
}

export async function updateStatusLocalizacao(item_id, area_item, disponivel) {
    await ready;

    if(area_item !== "Perdidos" && area_item !== "Encontrados") {
        throw new Error("Área de item inválida. Deve ser 'Perdidos' ou 'Encontrados'.");
    }

    if (disponivel !== 0 && disponivel !== 1) {
        throw new Error("Valor de 'disponivel' inválido. Deve ser 0 ou 1.");
    }

    run(
      `UPDATE localizacao_itens SET disponivel = ? WHERE item_id = ? AND area_item = ? `,
      [disponivel, item_id, area_item]
    )
}

export async function deleteLocalizacao(item_id, area_item) {
    await ready;

    if(area_item !== "Perdidos" && area_item !== "Encontrados") {
        throw new Error("Área de item inválida. Deve ser 'Perdidos' ou 'Encontrados'.");
    }

    run(
        'DELETE FROM localizacao_itens WHERE item_id = ? AND area_item = ?',
        [item_id, area_item]
    );

    return true;
}
