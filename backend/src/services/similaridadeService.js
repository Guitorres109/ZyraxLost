const stringSimilarity = require("string-similarity");
const createToken = require("./createToken");

const ItemPerdido = require("../models/itemPerdido");
const ItemEncontrado = require("../models/itemEncontrado");

// =========================================================
// JSON COM AS ZONAS DO MAPA
// Ajuste o caminho conforme a localização do seu arquivo.
// =========================================================

const mapa = require("../json/locais.json");


// =========================================================
// JUNTA TODAS AS ZONAS
// =========================================================

const zonas = [
  ...(mapa.zonas || []),
  ...(mapa.areas_externas || [])
];


// =========================================================
// NORMALIZA TEXTO
// Remove acentos, espaços extras e deixa minúsculo.
// =========================================================

function normalizarTexto(texto) {

  return String(texto || "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim()
    .toLowerCase();

}


// =========================================================
// CENTRO DA ZONA
// =========================================================
//
// Calcula o centro médio dos pontos do polígono.
//
// Exemplo:
//
// [32,34]
// [55,34]
// [54,62]
// [32,62]
//
// Retorna aproximadamente:
//
// { x: 43.25, y: 48 }
//
// =========================================================

function calcularCentro(zona) {

  if (
    !zona ||
    !Array.isArray(zona.pontos) ||
    zona.pontos.length === 0
  ) {
    return null;
  }

  let x = 0;
  let y = 0;

  for (const ponto of zona.pontos) {

    x += Number(ponto[0]);
    y += Number(ponto[1]);

  }

  return {
    x: x / zona.pontos.length,
    y: y / zona.pontos.length
  };

}


// =========================================================
// DISTÂNCIA ENTRE DUAS ZONAS
// =========================================================

function calcularDistancia(zona1, zona2) {

  const centro1 = calcularCentro(zona1);
  const centro2 = calcularCentro(zona2);

  if (!centro1 || !centro2) {
    return Infinity;
  }

  const dx = centro1.x - centro2.x;
  const dy = centro1.y - centro2.y;

  return Math.sqrt(
    Math.pow(dx, 2) +
    Math.pow(dy, 2)
  );

}


// =========================================================
// ENCONTRA A ZONA CORRESPONDENTE AO LOCAL
// =========================================================
//
// Primeiro tenta encontrar o nome exatamente.
//
// Depois usa string-similarity para aceitar:
//
// "patio"
// "pátio"
// "Patio"
// "Pátio da escola"
// etc.
//
// =========================================================

function encontrarZona(local) {

  const texto = normalizarTexto(local);

  if (!texto) {
    return null;
  }


  // -------------------------------------------------------
  // 1. Correspondência exata
  // -------------------------------------------------------

  const exata = zonas.find(zona =>
    normalizarTexto(zona.nome) === texto
  );

  if (exata) {
    return exata;
  }


  // -------------------------------------------------------
  // 2. Nome contido no texto
  //
  // Exemplo:
  //
  // "Pátio da escola"
  //
  // encontra:
  //
  // "Pátio"
  // -------------------------------------------------------

  const contida = zonas.find(zona => {

    const nomeZona = normalizarTexto(zona.nome);

    return (
      texto.includes(nomeZona) ||
      nomeZona.includes(texto)
    );

  });

  if (contida) {
    return contida;
  }


  // -------------------------------------------------------
  // 3. Similaridade textual
  // -------------------------------------------------------

  let melhorZona = null;
  let maiorSimilaridade = 0;

  for (const zona of zonas) {

    const similaridade = stringSimilarity.compareTwoStrings(
      texto,
      normalizarTexto(zona.nome)
    );

    if (similaridade > maiorSimilaridade) {

      maiorSimilaridade = similaridade;
      melhorZona = zona;

    }

  }


  // Evita associar locais completamente diferentes.
  if (maiorSimilaridade >= 0.45) {
    return melhorZona;
  }

  return null;

}


// =========================================================
// SIMILARIDADE DOS LOCAIS
// =========================================================
//
// Retorna entre 0 e 1.
//
// 1.00 = mesmo local
// 0.90 = praticamente no mesmo local
// 0.75 = muito próximo
// 0.60 = próximo
// 0.40 = distância média
// 0.20 = distante
// 0.00 = muito distante
//
// =========================================================

function calcularSimilaridadeLocal(local1, local2) {

  const texto1 = normalizarTexto(local1);
  const texto2 = normalizarTexto(local2);

  if (!texto1 || !texto2) {
    return 0;
  }


  // =======================================================
  // MESMO TEXTO
  // =======================================================

  if (texto1 === texto2) {
    return 1;
  }


  // =======================================================
  // LOCALIZA AS DUAS ZONAS NO JSON
  // =======================================================

  const zona1 = encontrarZona(local1);
  const zona2 = encontrarZona(local2);


  // =======================================================
  // SE NÃO ENCONTROU AS ZONAS
  //
  // Usa comparação textual como fallback.
  // =======================================================

  if (!zona1 || !zona2) {

    return stringSimilarity.compareTwoStrings(
      texto1,
      texto2
    );

  }


  // =======================================================
  // MESMA ZONA
  // =======================================================

  if (zona1.id === zona2.id) {
    return 1;
  }


  // =======================================================
  // CALCULA DISTÂNCIA
  // =======================================================

  const distancia = calcularDistancia(
    zona1,
    zona2
  );


  // =======================================================
  // CONVERTE DISTÂNCIA EM SIMILARIDADE
  // =======================================================
  //
  // Como os pontos do seu mapa estão em porcentagem
  // de 0 a 100, a distância máxima possível é
  // aproximadamente 141.
  //
  // Usamos uma escala progressiva.
  // =======================================================

  if (distancia <= 5) {
    return 0.95;
  }

  if (distancia <= 10) {
    return 0.90;
  }

  if (distancia <= 15) {
    return 0.80;
  }

  if (distancia <= 25) {
    return 0.70;
  }

  if (distancia <= 35) {
    return 0.60;
  }

  if (distancia <= 50) {
    return 0.45;
  }

  if (distancia <= 70) {
    return 0.30;
  }

  if (distancia <= 100) {
    return 0.15;
  }

  return 0.05;

}


// =========================================================
// SIMILARIDADE DE DATA
// =========================================================

function calcularSimilaridadeData(
  dataPerda,
  dataEncontro
) {

  if (!dataPerda || !dataEncontro) {
    return 0;
  }

  const d1 = new Date(dataPerda);
  const d2 = new Date(dataEncontro);

  if (
    Number.isNaN(d1.getTime()) ||
    Number.isNaN(d2.getTime())
  ) {
    return 0;
  }

  const dias = Math.abs(d2 - d1) /
    (1000 * 60 * 60 * 24);


  if (dias <= 1) return 1;

  if (dias <= 3) return 0.8;

  if (dias <= 7) return 0.6;

  if (dias <= 15) return 0.4;

  return 0.2;

}


// =========================================================
// COMPARAÇÃO DE CATEGORIA
// =========================================================

function mesmaCategoria(item1, item2) {

  return (
    normalizarTexto(item1.categoria) ===
    normalizarTexto(item2.categoria)
  );

}


// =========================================================
// SERVIÇO DE SIMILARIDADE
// =========================================================

const Similaridade = {


  // =======================================================
  // BUSCAR ITEM PERDIDO RELACIONADO
  // =======================================================

  async buscarItemPerdidoRelacionado(
    itemEncontradoId
  ) {

    const encontrado =
      await ItemEncontrado.findById(
        itemEncontradoId
      );


    if (!encontrado) {
      throw new Error(
        "Item encontrado não existe"
      );
    }


    if (encontrado.devolvido == 1) {
      throw new Error(
        "Este item já foi devolvido"
      );
    }


    const itensPerdidos =
      await ItemPerdido.findAll();


    const resultados = [];


    for (const perdido of itensPerdidos) {


      // ---------------------------------------------------
      // Já foi encontrado
      // ---------------------------------------------------

      if (perdido.encontrado == 1) {
        continue;
      }


      // ---------------------------------------------------
      // Categoria obrigatoriamente igual
      // ---------------------------------------------------

      if (!mesmaCategoria(
        perdido,
        encontrado
      )) {
        continue;
      }


      // ---------------------------------------------------
      // TÍTULO
      // ---------------------------------------------------

      const titulo =
        stringSimilarity.compareTwoStrings(

          normalizarTexto(
            perdido.titulo
          ),

          normalizarTexto(
            encontrado.titulo
          )

        );


      // ---------------------------------------------------
      // DESCRIÇÃO
      // ---------------------------------------------------

      const descricao =
        stringSimilarity.compareTwoStrings(

          normalizarTexto(
            perdido.descricao
          ),

          normalizarTexto(
            encontrado.descricao
          )

        );


      // ---------------------------------------------------
      // LOCAL POR PROXIMIDADE NO MAPA
      // ---------------------------------------------------

      const local =
        calcularSimilaridadeLocal(

          perdido.local,

          encontrado.local

        );


      // ---------------------------------------------------
      // DATA
      // ---------------------------------------------------

      const data =
        calcularSimilaridadeData(

          perdido.data_perda,

          encontrado.data_encontro

        );


      // ---------------------------------------------------
      // NOTA FINAL
      // ---------------------------------------------------

      const notaFinal =

        titulo * 0.40 +

        descricao * 0.35 +

        local * 0.15 +

        data * 0.10;


      // ---------------------------------------------------
      // RESULTADO
      // ---------------------------------------------------

      if (notaFinal >= 0.65) {

        resultados.push({

          similaridade: notaFinal,

          titulo: titulo,

          descricao: descricao,

          local: local,

          data: data,

          itemPerdido: perdido,

          itemEncontrado: encontrado

        });

      }

    }


    // -----------------------------------------------------
    // MAIOR SIMILARIDADE PRIMEIRO
    // -----------------------------------------------------

    resultados.sort(
      (a, b) =>
        b.similaridade -
        a.similaridade
    );


    // -----------------------------------------------------
    // MELHOR RESULTADO
    // -----------------------------------------------------

    return resultados[0] || null;

  },


  // =======================================================
  // BUSCAR TODOS OS SEMELHANTES
  // =======================================================

  async buscarSemelhantes() {

    const itensPerdidos =
      await ItemPerdido.findAll();

    const itensEncontrados =
      await ItemEncontrado.findAll();


    const resultados = [];


    for (const perdido of itensPerdidos) {


      if (perdido.encontrado == 1) {
        continue;
      }


      for (
        const encontrado of itensEncontrados
      ) {


        if (encontrado.devolvido == 1) {
          continue;
        }


        // -----------------------------------------------
        // CATEGORIA
        // -----------------------------------------------

        if (!mesmaCategoria(
          perdido,
          encontrado
        )) {
          continue;
        }


        // -----------------------------------------------
        // TÍTULO
        // -----------------------------------------------

        const titulo =
          stringSimilarity.compareTwoStrings(

            normalizarTexto(
              perdido.titulo
            ),

            normalizarTexto(
              encontrado.titulo
            )

          );


        // -----------------------------------------------
        // DESCRIÇÃO
        // -----------------------------------------------

        const descricao =
          stringSimilarity.compareTwoStrings(

            normalizarTexto(
              perdido.descricao
            ),

            normalizarTexto(
              encontrado.descricao
            )

          );


        // -----------------------------------------------
        // LOCAL
        // -----------------------------------------------

        const local =
          calcularSimilaridadeLocal(

            perdido.local,

            encontrado.local

          );


        // -----------------------------------------------
        // DATA
        // -----------------------------------------------

        const data =
          calcularSimilaridadeData(

            perdido.data_perda,

            encontrado.data_encontro

          );


        // -----------------------------------------------
        // NOTA FINAL
        // -----------------------------------------------

        const notaFinal =

          titulo * 0.40 +

          descricao * 0.35 +

          local * 0.15 +

          data * 0.10;


        // -----------------------------------------------
        // RESULTADO
        // -----------------------------------------------

        if (notaFinal >= 0.65) {

          const token =
            await createToken(encontrado);


          resultados.push({

            similaridade:
              Number(
                (notaFinal * 100)
                  .toFixed(2)
              ),

            titulo:
              Number(
                (titulo * 100)
                  .toFixed(2)
              ),

            descricao:
              Number(
                (descricao * 100)
                  .toFixed(2)
              ),

            local:
              Number(
                (local * 100)
                  .toFixed(2)
              ),

            data:
              Number(
                (data * 100)
                  .toFixed(2)
              ),

            itemPerdido:
              perdido,

            itemEncontrado:
              encontrado,

            token: token

          });

        }

      }

    }


    // =====================================================
    // ORDENA DO MAIOR PARA O MENOR
    // =====================================================

    resultados.sort(
      (a, b) =>
        b.similaridade -
        a.similaridade
    );


    return resultados;

  }

};


module.exports = Similaridade;