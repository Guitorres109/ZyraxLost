import jwt from "jsonwebtoken";
import Sessao from "../models/sessao.js";

export default function auth(req, res, next) {

    try {

        const sessaoId = req.cookies["__Host-sessaoId"];

        if (!sessaoId) {
            return res.status(401).json({
                erro: "Não autenticado"
            });
        }

        const sessao = Sessao.buscarPorId(sessaoId);

        if (!sessao) {
            return res.status(401).json({
                erro: "Sessão inválida"
            });
        }

        // Verifica se a sessão expirou
        if (
            new Date(sessao.expira_em) <= new Date()
        ) {

            Sessao.excluir(sessaoId);

            res.clearCookie("__Host-sessaoId", {
                path: "/"
            });

            return res.status(401).json({
                erro: "Sessão expirada"
            });
        }

        const payload = jwt.verify(
            sessao.token,
            process.env.JWT_SECRET,
            {
                issuer: "zyrax-lost",
                audience: "zyrax-lost-api"
            }
        );

        req.usuario = payload;

        // Também pode ser útil:
        req.sessao = sessao;

        next();

    } catch (erro) {

        console.error("Erro na autenticação:", erro);

        return res.status(401).json({
            erro: "Sessão inválida"
        });
    }
}