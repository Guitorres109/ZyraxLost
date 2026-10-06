const jwt = require('jsonwebtoken');
const Sessao = require('../models/sessao');

const COOKIE_OPTIONS = {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/'
};

async function authAny(req, res, next) {

    try {

        const sessaoUsuario = req.cookies?.sessaoUsuario;
        const sessaoAdm = req.cookies?.sessaoAdm;

        // =====================================================
        // TENTA PRIMEIRO A SESSÃO DE USUÁRIO
        // =====================================================

        let sessaoId = sessaoUsuario;
        let tipoSessao = 'usuario';

        // Se não existir, tenta ADM
        if (!sessaoId && sessaoAdm) {
            sessaoId = sessaoAdm;
            tipoSessao = 'adm';
        }

        if (!sessaoId) {
            return res.status(401).json({
                erro: 'Não autenticado'
            });
        }

        // =====================================================
        // BUSCA SESSÃO NO BANCO
        // =====================================================

        const sessao = await Sessao.buscarPorId(sessaoId);

        if (!sessao) {

            if (tipoSessao === 'adm') {
                res.clearCookie('sessaoAdm', COOKIE_OPTIONS);
            } else {
                res.clearCookie('sessaoUsuario', COOKIE_OPTIONS);
            }

            return res.status(401).json({
                erro: 'Sessão inválida'
            });
        }

        // =====================================================
        // VERIFICA EXPIRAÇÃO
        // =====================================================

        if (new Date(sessao.expiraEm) <= new Date()) {

            await Sessao.excluir(sessaoId);

            if (tipoSessao === 'adm') {
                res.clearCookie('sessaoAdm', COOKIE_OPTIONS);
            } else {
                res.clearCookie('sessaoUsuario', COOKIE_OPTIONS);
            }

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
        // DISPONIBILIZA INFORMAÇÕES
        // =====================================================

        req.usuario = payload;
        req.sessao = sessao;
        req.tipoSessao = tipoSessao;

        next();

    } catch (erro) {

        console.error(
            'Erro na autenticação:',
            erro
        );

        return res.status(401).json({
            erro: 'Sessão inválida'
        });
    }
}

module.exports = authAny;