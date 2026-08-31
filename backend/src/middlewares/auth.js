const jwt = require('jsonwebtoken');
const Sessao = require('../models/sessao');

async function auth(req, res, next) {
    try {

        const sessaoId = req.cookies['sessaoId'];

        // console.log('Cookie recebido:', sessaoId ? 'SIM' : 'NÃO');

        if (!sessaoId) {
            return res.status(401).json({
                erro: 'Não autenticado'
            });
        }

        const sessao = await Sessao.buscarPorId(sessaoId);

        if (!sessao) {
            return res.status(401).json({
                erro: 'Sessão inválida'
            });
        }

        if (new Date(sessao.expira_em) <= new Date()) {

            await Sessao.excluir(sessaoId);

            res.clearCookie('sessaoId', {
                httpOnly: true,
                secure: false,
                sameSite: 'lax',
                path: '/'
            });

            return res.status(401).json({
                erro: 'Sessão expirada'
            });
        }

        const payload = jwt.verify(
            sessao.token,
            process.env.JWT_SECRET,
            {
                issuer: 'zyrax-lost',
                audience: 'zyrax-lost-api'
            }
        );

        req.usuario = payload;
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