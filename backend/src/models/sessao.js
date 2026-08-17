const { ready, run, get } = require("../database/sqlite");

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
    },

    async excluirExpiradas() {
        await ready;

        return await run(
            `
            DELETE FROM sessoes
            WHERE expira_em <= CURRENT_TIMESTAMP
            `
        );
    }
};


// Limpa sessões expiradas a cada 1 hora
async function limparSessoesExpiradas() {
    try {
        const resultado = await Sessao.excluirExpiradas();

        console.log(
            `Sessões expiradas removidas: ${resultado?.changes ?? 0}`
        );

    } catch (erro) {
        console.error(
            "Erro ao limpar sessões expiradas:",
            erro
        );
    }
}

setInterval(
    limparSessoesExpiradas,
    60 * 60 * 1000
);


module.exports = Sessao;