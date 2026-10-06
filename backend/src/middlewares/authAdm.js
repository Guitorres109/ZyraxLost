const jwt = require('jsonwebtoken');
const Sessao = require('../models/sessao');

const COOKIE_ADM = 'sessaoAdm';

const COOKIE_OPTIONS = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/'
};


async function authAdm(req, res, next) {

    try {

        // =====================================================
        // SOMENTE COOKIE DO SISTEMA ADM
        // =====================================================

        const sessaoId = req.cookies?.[COOKIE_ADM];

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
                COOKIE_ADM,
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
                COOKIE_ADM,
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
        // GARANTE QUE É ADMINISTRADOR
        // =====================================================

        if (payload.perfil !== 'Administrador') {

            return res.status(403).json({
                erro: 'Acesso permitido somente para administradores'
            });
        }


        req.usuario = payload;
        req.sessao = sessao;

        next();

    } catch (erro) {

        console.error(
            'Erro na autenticação ADM:',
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


module.exports = authAdm;