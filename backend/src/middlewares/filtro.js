const { contemPalavrao } = require("../utils/filtro")

function filtro(campos = []) {
    return (req, res, next) => {
        console.log("BODY:", req.body)
        console.log("CAMPOS:", campos)
        for (const campo of campos) {
            const valor = req.body?.[campo]

            if (typeof valor !== "string") {
                continue
            }

            if (contemPalavrao(valor)) {
                return res.status(400).json({
                    erro: `O campo "${campo}" contém linguagem inadequada.`
                })
            }
        }

        next()
    }
}

module.exports = filtro
