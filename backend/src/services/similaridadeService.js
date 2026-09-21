const stringSimilarity = require("string-similarity");
const createToken = require("./createToken");
const ItemPerdido = require("../models/itemPerdido");
const ItemEncontrado = require("../models/itemEncontrado");

const Similaridade = {

  async buscarSemelhantes() {

    const itensPerdidos = await ItemPerdido.findAll();
    const itensEncontrados = await ItemEncontrado.findAll();

    const resultados = [];

    for (const perdido of itensPerdidos) {

      if (perdido.encontrado == 1) continue;

      for (const encontrado of itensEncontrados) {

        if (encontrado.devolvido == 1) continue;

        // Categoria obrigatoriamente igual
        if (
          perdido.categoria.trim().toLowerCase() !==
          encontrado.categoria.trim().toLowerCase()
        ) {
          continue;
        }

        // Similaridade do título
        const titulo = stringSimilarity.compareTwoStrings(
          perdido.titulo.toLowerCase(),
          encontrado.titulo.toLowerCase()
        );

        // Similaridade da descrição
        const descricao = stringSimilarity.compareTwoStrings(
          perdido.descricao.toLowerCase(),
          encontrado.descricao.toLowerCase()
        );

        // Similaridade do local
        const local = stringSimilarity.compareTwoStrings(
          (perdido.local || "").toLowerCase(),
          (encontrado.local || "").toLowerCase()
        );

        // Similaridade da data
        let data = 0;

        if (perdido.data_perda && encontrado.data_encontro) {

          const d1 = new Date(perdido.data_perda);
          const d2 = new Date(encontrado.data_encontro);

          const dias = Math.abs(d2 - d1) / (1000 * 60 * 60 * 24);

          if (dias <= 1) data = 1;
          else if (dias <= 3) data = 0.8;
          else if (dias <= 7) data = 0.6;
          else if (dias <= 15) data = 0.4;
          else data = 0.2;
        }

        // Nota final
        const notaFinal =
          titulo * 0.40 +
          descricao * 0.35 +
          local * 0.15 +
          data * 0.10;

        // Existe similaridade suficiente
        if (notaFinal >= 0.65) {

          const token = await createToken(encontrado);


          resultados.push({
            token,

            similaridade: Number((notaFinal * 100).toFixed(2)),
            titulo: Number((titulo * 100).toFixed(2)),
            descricao: Number((descricao * 100).toFixed(2)),
            local: Number((local * 100).toFixed(2)),
            data: Number((data * 100).toFixed(2)),

            itemPerdido: perdido,
            itemEncontrado: encontrado
          });
        }
      }
    }

    resultados.sort((a, b) => b.similaridade - a.similaridade);

    return resultados;
  }

};

module.exports = Similaridade;