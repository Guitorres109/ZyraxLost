import { useEffect, useState } from "react";

import "../../style/components/Mapa.css";

export default function Mapa() {

    const [pins, setPins] = useState([]);

    const zonas = [
        
        {
            id: 1,
            nome: "Anfiteatro",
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
            nome: "Bloco 1",
            pontos: [
                [60, 9],
                [70, 9],
                [70, 66],
                [60, 66]
            ]
        },
        
        {
            id: 7,
            nome: "Bloco 2",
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
        },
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

    function pontoDentroDaZona(x, y, pontos) {
        let dentro = false;

        for (let i = 0, j = pontos.length - 1; i < pontos.length; j = i++) {

            const xi = pontos[i][0];
            const yi = pontos[i][1];

            const xj = pontos[j][0];
            const yj = pontos[j][1];

            const cruza =
                ((yi > y) !== (yj > y)) &&
                (x < (xj - xi) * (y - yi) / (yj - yi) + xi);

            if (cruza) {
                dentro = !dentro;
            }
        }

        return dentro;
    }


    function adicionarPin(e) {

        const mapa = e.currentTarget.getBoundingClientRect();

        const x =
            ((e.clientX - mapa.left) / mapa.width) * 100;

        const y =
            ((e.clientY - mapa.top) / mapa.height) * 100;


        // Primeiro procura nas zonas principais
        const zonaEncontrada = zonas.find(zona =>
            pontoDentroDaZona(x, y, zona.pontos)
        );


        // Se não encontrou, procura nas áreas externas
        const areaExternaEncontrada = !zonaEncontrada
            ? areasExternas.find(area =>
                pontoDentroDaZona(x, y, area.pontos)
            )
            : null;


        const localEncontrado =
            zonaEncontrada || areaExternaEncontrada;


        const novoPin = {

            id: Date.now(),

            x,
            y,

            nome: `Local ${pins.length + 1}`,

            zonaId: localEncontrado?.id ?? null,

            zonaNome:
                localEncontrado?.nome ??
                "Área não mapeada",

            tipo:
                zonaEncontrada
                    ? "zona"
                    : areaExternaEncontrada
                        ? "externa"
                        : "desconhecida"
        };


        setPins(prev => [
            ...prev,
            novoPin
        ]);
    }


    return (
        <div className="locais">

            <div
                className="mapa-escola"
                onClick={adicionarPin}
            >

                <img
                    src="/Mapa-senai.svg"
                    alt="Mapa da escola"
                />


                {/* =========================
                    ZONAS
                ========================= */}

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
                                .map(([x, y]) => `${x},${y}`)
                                .join(" ")
                            }
                        />

                    ))}

                </svg>


                {/* =========================
                    NOMES DAS ZONAS
                ========================= */}

                {zonas.map(zona => {

                    // Calcula o centro aproximado da zona
                    const centroX =
                        zona.pontos.reduce(
                            (soma, ponto) => soma + ponto[0],
                            0
                        ) / zona.pontos.length;

                    const centroY =
                        zona.pontos.reduce(
                            (soma, ponto) => soma + ponto[1],
                            0
                        ) / zona.pontos.length;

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
{/* 
                {areasExternas.map(area => (
                    <polygon
                        key={area.id}
                        className="zona zona-externa"
                        points={area.pontos
                            .map(([x, y]) => `${x},${y}`)
                            .join(" ")
                        }
                    />
                ))}

                {areasExternas.map(area => {

                    const centroX =
                        area.pontos.reduce(
                            (soma, ponto) => soma + ponto[0],
                            0
                        ) / area.pontos.length;

                    const centroY =
                        area.pontos.reduce(
                            (soma, ponto) => soma + ponto[1],
                            0
                        ) / area.pontos.length;

                    return (
                        <div
                            key={`nome-externa-${area.id}`}
                            className="nome-zona nome-externa"
                            style={{
                                left: `${centroX}%`,
                                top: `${centroY}%`
                            }}
                        >
                            {area.nome}
                        </div>
                    );

                })} */}


                {/* =========================
                    PINS
                ========================= */}

                {pins.map(pin => (
                    <div
                        key={pin.id}
                        className="pin"
                        style={{
                            left: `${pin.x}%`,
                            top: `${pin.y}%`
                        }}
                    >
                        <span className="pin-icon">📍</span>

                        <div className="pin-info">
                            <strong>{pin.nome}</strong>

                            <span>
                                {pin.zonaNome}
                            </span>
                        </div>
                    </div>
                ))}

            </div>

        </div>
    );
}