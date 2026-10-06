import { useEffect, useState } from "react";
import { api, API_URL } from "../../services/api";

import "../../style/components/Mapa.css";

export default function Mapa() {

    const [pins, setPins] = useState([]);
    const [carregando, setCarregando] = useState(true);

    const zonas = [

        {
            id: 1,
            nome: "Auditório",
            pontos: [
                [67, 13],
                [85, 13],
                [85, 23],
                [67, 23]
            ]
        },

        {
            id: 2,
            nome: "Mecânica",
            pontos: [
                [6, 62],
                [50, 62],
                [50, 84],
                [6, 84]
            ]
        },

        {
            id: 3,
            nome: "Quadra",
            pontos: [
                [20, 42],
                [32, 42],
                [32, 60],
                [20, 60]
            ]
        },

        {
            id: 4,
            nome: "Pátio",
            pontos: [
                [32, 34],
                [55, 34],
                [54, 62],
                [32, 62]
            ]
        },

        {
            id: 5,
            nome: "Biblioteca",
            pontos: [
                [60, 66],
                [70, 66],
                [70, 86],
                [60, 86]
            ]
        },

        {
            id: 6,
            nome: "Gestão",
            pontos: [
                [60, 9],
                [70, 9],
                [70, 66],
                [60, 66]
            ]
        },

        {
            id: 7,
            nome: "Elétrica",
            pontos: [
                [15, 13],
                [29, 13],
                [29, 39],
                [15, 39]
            ]
        },

        {
            id: 8,
            nome: "Refeitório",
            pontos: [
                [32, 14],
                [50, 14],
                [50, 30],
                [32, 30]
            ]
        }

    ];


    /*
     * ==========================================
     * BUSCAR LOCALIZAÇÕES
     * ==========================================
     */

    useEffect(() => {

        async function carregarLocalizacoes() {

            try {

                setCarregando(true);

                /*
                 * Busca:
                 *
                 * [
                 *   {
                 *      id: 1,
                 *      item_id: 70,
                 *      area_item: "Perdidos",
                 *      x: 73.64,
                 *      y: 62.3,
                 *      zona_id: 104,
                 *      zona_nome: "Área Externa Sul",
                 *      tipo: "externa"
                 *   }
                 * ]
                 */

                const localizacoes =
                    await api(
                        "GET",
                        "/localizacoes"
                    );


                if (!Array.isArray(localizacoes)) {

                    console.error(
                        "A API não retornou uma lista de localizações."
                    );

                    return;
                }


                /*
                 * Para cada localização,
                 * busca os dados do item.
                 */

                const pinsComDados =
                    await Promise.all(

                        localizacoes.map(
                            async (localizacao) => {

                                try {

                                    const item =
                                        await buscarItem(
                                            localizacao
                                        );


                                    return {

                                        id:
                                            localizacao.id,

                                        itemId:
                                            localizacao.item_id,

                                        x:
                                            Number(
                                                localizacao.x
                                            ),

                                        y:
                                            Number(
                                                localizacao.y
                                            ),

                                        zonaId:
                                            localizacao.zona_id,

                                        zonaNome:
                                            localizacao.zona_nome,

                                        tipo:
                                            localizacao.tipo,

                                        areaItem:
                                            localizacao.area_item,

                                        item

                                    };

                                } catch (erro) {

                                    console.error(
                                        `Erro ao buscar item ${localizacao.item_id}:`,
                                        erro
                                    );


                                    /*
                                     * Mesmo se os dados do item
                                     * falharem, mantém o pin.
                                     */

                                    return {

                                        id:
                                            localizacao.id,

                                        itemId:
                                            localizacao.item_id,

                                        x:
                                            Number(
                                                localizacao.x
                                            ),

                                        y:
                                            Number(
                                                localizacao.y
                                            ),

                                        zonaId:
                                            localizacao.zona_id,

                                        zonaNome:
                                            localizacao.zona_nome,

                                        tipo:
                                            localizacao.tipo,

                                        areaItem:
                                            localizacao.area_item,

                                        item: null

                                    };

                                }

                            }
                        )
                    );


                setPins(pinsComDados);

            } catch (erro) {

                console.error(
                    "Erro ao carregar localizações:",
                    erro
                );

            } finally {

                setCarregando(false);

            }

        }


        carregarLocalizacoes();
        ajustarBaloes();

    }, []);

    function ajustarBaloes() {
        const mapa = document.querySelector('.mapa-escola');

        if (!mapa) return;

        const pins = mapa.querySelectorAll('.item-pin');

        const mapaRect = mapa.getBoundingClientRect();

        pins.forEach(pin => {

            pin.classList.remove(
                'borda-esquerda',
                'borda-direita',
                'borda-topo'
            );

            const rect = pin.getBoundingClientRect();

            const distanciaEsquerda =
                rect.left - mapaRect.left;

            const distanciaDireita =
                mapaRect.right - rect.right;

            const distanciaTopo =
                rect.top - mapaRect.top;


            /*
            * Largura aproximada do card.
            */
            const larguraBalao = 230;

            /*
            * Margem de segurança.
            */
            const margem = 15;


            // Próximo da esquerda
            if (
                distanciaEsquerda <
                (larguraBalao / 2) + margem
            ) {
                pin.classList.add('borda-esquerda');
            }


            // Próximo da direita
            if (
                distanciaDireita <
                (larguraBalao / 2) + margem
            ) {
                pin.classList.add('borda-direita');
            }


            // Próximo do topo
            if (
                distanciaTopo < 150
            ) {
                pin.classList.add('borda-topo');
            }
        });
    }



    /*
     * ==========================================
     * BUSCAR ITEM
     * ==========================================
     */

    async function buscarItem(localizacao) {

        const itemId =
            localizacao.item_id;
        /*
         * Se a localização pertence a
         * itens encontrados.
         */

        if ( localizacao.area_item === "Encontrados") {
            const data = await api("GET", `/itens-encontrados/id/${itemId}`);
            console.log(data)
            return data

        }


        /*
         * Se pertence a itens perdidos.
         */

        if (
            localizacao.area_item ===
            "Perdidos"
        ) {

            return await api(
                "GET",
                `/itens-perdidos/id/${itemId}`
            );

        }


        return null;
    }


    return (

        <div className="locais">

            <div className="mapa-escola">

                <img
                    src="/Mapa-senai.svg"
                    alt="Mapa da escola"
                />


                {/* ==================================
                    ZONAS
                ================================== */}

                <svg
                    className="zonas-svg"
                    viewBox="0 0 100 100"
                    preserveAspectRatio="none"
                >

                    {zonas.map(zona => (

                        <polygon
                            key={zona.id}
                            className="zona"
                            points={zona.pontos
                                .map(
                                    ([x, y]) =>
                                        `${x},${y}`
                                )
                                .join(" ")
                            }
                        />

                    ))}

                </svg>


                {/* ==================================
                    NOMES DAS ZONAS
                ================================== */}

                {zonas.map(zona => {

                    const centroX =
                        zona.pontos.reduce(
                            (soma, ponto) =>
                                soma + ponto[0],
                            0
                        ) / zona.pontos.length;


                    const centroY =
                        zona.pontos.reduce(
                            (soma, ponto) =>
                                soma + ponto[1],
                            0
                        ) / zona.pontos.length;


                    return (

                        <div
                            key={`nome-${zona.id}`}
                            className="nome-zona"
                            style={{
                                left:
                                    `${centroX}%`,

                                top:
                                    `${centroY}%`
                            }}
                        >
                            {zona.nome}
                        </div>

                    );

                })}


                {/* ==================================
                    CARREGANDO
                ================================== */}

                {carregando && (

                    <div className="mapa-carregando">
                        Carregando itens...
                    </div>

                )}


                {/* ==================================
                    PINS
                ================================== */}

                {pins.map(pin => (

                    
                    <div
                    key={pin.id}
                    className={`item-pin ${
                        pin.areaItem === "Perdidos"
                        ? "item-pin-perdido"
                        : "item-pin-encontrado"
                    }`}
                    style={{
                        left: `${pin.x}%`,
                        top: `${pin.y}%`
                    }}
                    >
                        {/* Ícone do pin */}

                        <div className="item-pin-icon">

                            {/* {pin.areaItem === "Perdidos"
                                ? "!"
                                : "✓"
                            } */}

                            {pin.item.foto && 
                                <img className="pin-foto" src={`${API_URL}/uploads/${pin.item.foto}`} alt="" />
                            }


                        </div>


                        {/* ==================================
                            BALÃO
                        ================================== */}

                        <div className="item-balao">

                            {pin.item?.foto && (

                                <img
                                    className="item-balao-foto"
                                    src={`${API_URL}/uploads/${pin.item.foto}`}
                                    alt={
                                        pin.item.titulo ||
                                        "Foto do item"
                                    }
                                />

                            )}


                            <div className="item-balao-conteudo">

                                <span
                                    className={`item-balao-tipo ${
                                        pin.areaItem === "Perdidos"
                                            ? "tipo-perdido"
                                            : "tipo-encontrado"
                                    }`}
                                >
                                    {pin.areaItem}
                                </span>


                                <strong>
                                    {pin.item?.titulo ||
                                        `Item #${pin.itemId}`}
                                </strong>


                                {pin.item?.categoria && (

                                    <span>
                                        {pin.item.categoria}
                                    </span>

                                )}

                                <div className="item-balao-container-infos">
                                    <span className="item-balao-local">

                                        <i className="bi bi-geo-alt-fill"></i>

                                        {pin.zonaNome}

                                    </span>

                                    <span className="item-balao-local">

                                        <i class="bi bi-calendar-event-fill"></i>
                                            {
                                                pin.areaItem === "Perdidos"
                                                    ? new Date(pin.item.data_perda).toLocaleDateString("pt-BR")
                                                    : new Date(pin.item.data_encontro).toLocaleDateString("pt-BR")
                                            }

                                    </span>
                                </div>

                                <div className="pin-user">

                                    <div className="pin-user-avatar">

                                        <i className="bi bi-person-fill"></i>

                                    </div>

                                    <div className="pin-user-info">

                                        <span className="pin-user-label">
                                            {pin.areaItem === "Perdidos"
                                                    ? "Perdido por"
                                                    : "Encontrado por"
                                            }
                                        </span>

                                        <span className="pin-user-name">
                                            {pin.areaItem === "Perdidos"
                                                    ? pin.item.pessoa_perdeu.nome
                                                    : pin.item.pessoa_encontrou.nome
                                            }
                                        </span>

                                    </div>

                                </div>

                            </div>

                        </div>

                    </div>

                ))}

            </div>

        </div>

    );
}
