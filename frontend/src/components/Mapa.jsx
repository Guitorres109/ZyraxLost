import { useEffect, useState } from "react";
import "../style/components/Mapa.css";

export default function Mapa({
    onLocalSelecionado,
    localizacao = null,
    modo = "input"
}) {

    const [pin, setPin] = useState(null);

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

    const areasExternas = [
        {
            id: 101,
            nome: "Área Externa Norte",
            pontos: [
                [0, 0],
                [50, 0],
                [50, 50],
                [0, 50]
            ]
        },

        {
            id: 102,
            nome: "Área Externa Leste",
            pontos: [
                [50, 0],
                [100, 0],
                [100, 50],
                [50, 50]
            ]
        },

        {
            id: 103,
            nome: "Área Externa Oeste",
            pontos: [
                [0, 50],
                [50, 50],
                [50, 100],
                [0, 100]
            ]
        },

        {
            id: 104,
            nome: "Área Externa Sul",
            pontos: [
                [50, 50],
                [100, 50],
                [100, 100],
                [50, 100]
            ]
        }
    ];


    /* ==========================================
       VERIFICAR SE PONTO ESTÁ DENTRO DA ZONA
    ========================================== */

    function pontoDentroDaZona(x, y, pontos) {

        let dentro = false;

        for (
            let i = 0, j = pontos.length - 1;
            i < pontos.length;
            j = i++
        ) {

            const xi = pontos[i][0];
            const yi = pontos[i][1];

            const xj = pontos[j][0];
            const yj = pontos[j][1];

            const cruza =
                ((yi > y) !== (yj > y)) &&
                (
                    x <
                    ((xj - xi) * (y - yi)) /
                    (yj - yi) +
                    xi
                );

            if (cruza) {
                dentro = !dentro;
            }
        }

        return dentro;
    }


    /* ==========================================
       ENCONTRAR ZONA PELAS COORDENADAS
    ========================================== */

    function encontrarZona(x, y) {

        const zonaEncontrada = zonas.find(zona =>
            pontoDentroDaZona(
                x,
                y,
                zona.pontos
            )
        );

        if (zonaEncontrada) {
            return {
                ...zonaEncontrada,
                tipo: "zona"
            };
        }

        const areaExternaEncontrada =
            areasExternas.find(area =>
                pontoDentroDaZona(
                    x,
                    y,
                    area.pontos
                )
            );

        if (areaExternaEncontrada) {
            return {
                ...areaExternaEncontrada,
                tipo: "externa"
            };
        }

        return null;
    }


    /* ==========================================
       OUTPUT
       Recebe localização salva no banco
    ========================================== */

    useEffect(() => {

        if (
            modo !== "output" ||
            !localizacao
        ) {
            return;
        }

        const x = Number(localizacao.x);
        const y = Number(localizacao.y);

        if (
            Number.isNaN(x) ||
            Number.isNaN(y)
        ) {
            setPin(null);
            return;
        }

        const zona =
            encontrarZona(x, y);

        setPin({
            x,
            y,

            zonaId:
                localizacao.zona_id ??
                zona?.id ??
                null,

            zonaNome:
                localizacao.zona_nome ??
                zona?.nome ??
                "Área não mapeada",

            tipo:
                localizacao.tipo ??
                zona?.tipo ??
                "desconhecida",

            itemId:
                localizacao.item_id ??
                null,

            areaItem:
                localizacao.area_item ??
                null
        });

    }, [localizacao, modo]);


    /* ==========================================
       INPUT
       Clique do usuário no mapa
    ========================================== */

    function selecionarLocal(e) {

        // No modo output o mapa não recebe novos locais
        if (modo === "output") {
            return;
        }

        const mapa =
            e.currentTarget.getBoundingClientRect();

        const x =
            ((e.clientX - mapa.left) /
                mapa.width) * 100;

        const y =
            ((e.clientY - mapa.top) /
                mapa.height) * 100;


        const localEncontrado =
            encontrarZona(x, y);


        const local = {

            x: Number(x.toFixed(2)),

            y: Number(y.toFixed(2)),

            zonaId:
                localEncontrado?.id ??
                null,

            zonaNome:
                localEncontrado?.nome ??
                "Área não mapeada",

            tipo:
                localEncontrado?.tipo ??
                "desconhecida"
        };


        setPin(local);


        if (onLocalSelecionado) {
            onLocalSelecionado(local);
        }
    }


    return (
        <div className="locais">

            <div
                className={`mapa-escola mapa-${modo}`}
                onClick={selecionarLocal}
            >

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
                        ) /
                        zona.pontos.length;


                    const centroY =
                        zona.pontos.reduce(
                            (soma, ponto) =>
                                soma + ponto[1],
                            0
                        ) /
                        zona.pontos.length;


                    return (
                        <div
                            key={`nome-${zona.id}`}
                            className="nome-zona"
                            style={{
                                left: `${centroX}%`,
                                top: `${centroY}%`
                            }}
                        >
                            {zona.nome}
                        </div>
                    );

                })}


                {/* ==================================
                    PIN
                ================================== */}

                {pin && (

                    <div
                        className="pin"
                        style={{
                            left: `${pin.x}%`,
                            top: `${pin.y}%`
                        }}
                    >

                        <i
                            className={`pin-icon bi ${
                                modo !== "output"
                                    ? "bi bi-box-seam-fill"
                                    : pin.areaItem === "Perdidos"
                                        ? "bi bi-exclamation-circle-fill"
                                        : pin.areaItem === "Encontrados"
                                            ? "bi bi-check-circle-fill"
                                            : "bi-question-circle-fill"
                            }`}
                            id={
                                modo === "output"
                                    ? pin.areaItem === "Perdidos"
                                        ? "item-perdido"
                                        : pin.areaItem === "Encontrados"
                                            ? "item-encontrado"
                                            : "item-neutro"
                                    : undefined
                            }
                        />


                        <div
                            className="pin-info"
                        >
                            <strong>
                                {modo === "output"
                                    ? `Local do item`
                                    : "Local selecionado"
                                }
                            </strong>

                            <span>{pin.zonaNome}</span>
                        </div>

                    </div>

                )}

            </div>

        </div>
    );
}