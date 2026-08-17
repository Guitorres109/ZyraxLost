const jwt = require('jsonwebtoken');
const Sessao = require('../models/sessao');

async function auth(req, res, next) {

    try {

        const sessaoId = req.cookies['__Host-sessaoId'];

        if (!sessaoId) {
            return res.status(401).json({
                erro: 'Não autenticado'
            });
        }

        // Busca a sessão no banco
        const sessao = await Sessao.buscarPorId(sessaoId);

        if (!sessao) {
            return res.status(401).json({
                erro: 'Sessão inválida'
            });
        }

        // Verifica se a sessão expirou
        if (new Date(sessao.expira_em) <= new Date()) {

            await Sessao.excluir(sessaoId);

            res.clearCookie('__Host-sessaoId', {
                httpOnly: true,
                secure: process.env.NODE_ENV === 'production',
                sameSite: 'lax',
                path: '/'
            });

            return res.status(401).json({
                erro: 'Sessão expirada'
            });
        }

        // O JWT fica somente no backend.
        // Ele é recuperado através da sessão.
        const payload = jwt.verify(
            sessao.token,
            process.env.JWT_SECRET,
            {
                issuer: 'zyrax-lost',
                audience: 'zyrax-lost-api'
            }
        );

        // Disponibiliza os dados do usuário para as rotas
        req.usuario = payload;

        // Disponibiliza a sessão para as rotas, se necessário
        req.sessao = sessao;

        next();

    } catch (erro) {

        console.error('Erro na autenticação:', erro);

        if (erro.name === 'TokenExpiredError') {
            return res.status(401).json({
                erro: 'Sessão expirada'
            });
        }

        return res.status(401).json({
            erro: 'Sessão inválida'
        });
    }
}

module.exports = auth;