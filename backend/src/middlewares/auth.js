const jwt = require('jsonwebtoken');
const Sessao = require('../models/sessao');

const COOKIE_USUARIO = 'sessaoUsuario';

const COOKIE_OPTIONS = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/'
};


async function auth(req, res, next) {

    try {

        // =====================================================
        // SOMENTE COOKIE DO SISTEMA DE USUÁRIOS
        // =====================================================

        const sessaoId = req.cookies?.[COOKIE_USUARIO];

        if (!sessaoId) {

            return res.status(401).json({
                erro: 'Não autenticado'
            });
        }


        // =====================================================
        // BUSCA SESSÃO
        // =====================================================

        const sessao = await Sessao.buscarPorId(sessaoId);

        if (!sessao) {

            res.clearCookie(
                COOKIE_USUARIO,
                COOKIE_OPTIONS
            );

            return res.status(401).json({
                erro: 'Sessão inválida'
            });
        }


        // =====================================================
        // VERIFICA EXPIRAÇÃO
        // =====================================================

        if (new Date(sessao.expiraEm) <= new Date()) {

            await Sessao.excluir(sessaoId);

            res.clearCookie(
                COOKIE_USUARIO,
                COOKIE_OPTIONS
            );

            return res.status(401).json({
                erro: 'Sessão expirada'
            });
        }


        // =====================================================
        // VALIDA JWT
        // =====================================================

        const payload = jwt.verify(
            sessao.token,
            process.env.JWT_SECRET,
            {
                issuer: 'zyrax-lost',
                audience: 'zyrax-lost-api'
            }
        );


        // =====================================================
        // DISPONIBILIZA USUÁRIO PARA AS ROTAS
        // =====================================================

        req.usuario = payload;
        req.sessao = sessao;

        next();

    } catch (erro) {

        console.error(
            'Erro na autenticação:',
            erro
        );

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
