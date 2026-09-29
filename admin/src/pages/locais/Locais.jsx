import { useState } from "react";
import "../../style/Pages/Locais.css";

export default function Locais() {

    const [pins, setPins] = useState([]);

    // Zonas da escola
    const zonas = [
        {
            id: 1,
            nome: "Refeitório",
            x: 32,
            y: 14,
            largura: 18,
            altura: 16
        },
        {
            id: 2,
            nome: "Mecânica",
            x: 6,
            y: 62,
            largura: 44,
            altura: 22
        },
        {
            id: 3,
            nome: "Quadra",
            x: 20,
            y: 42,
            largura: 12,
            altura: 18
        },
        {
            id: 5,
            nome: "Pátio",
            x: 35,
            y: 35,
            largura: 14,
            altura: 25
        },
        {
            id: 4,
            nome: "Biblioteca",
            x: 60,
            y: 66,
            largura: 10,
            altura: 20
        },
        {
            id: 4,
            nome: "Salas de Aula",
            x: 60,
            y: 9,
            largura: 10,
            altura: 77
        }
    ];

    function adicionarPin(e) {

        const mapa = e.currentTarget.getBoundingClientRect();

        const x = ((e.clientX - mapa.left) / mapa.width) * 100;
        const y = ((e.clientY - mapa.top) / mapa.height) * 100;

        const novoPin = {
            id: Date.now(),
            x,
            y,
            nome: `Local ${pins.length + 1}`
        };

        setPins(prev => [...prev, novoPin]);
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

                {/* ZONAS */}
                {zonas.map(zona => (
                    <div
                        key={zona.id}
                        className="zona"
                        style={{
                            left: `${zona.x}%`,
                            top: `${zona.y}%`,
                            width: `${zona.largura}%`,
                            height: `${zona.altura}%`
                        }}
                        onClick={(e) => e.stopPropagation()}
                    >
                        <span>{zona.nome}</span>
                    </div>
                ))}

                {/* PINS */}
                {pins.map(pin => (
                    <div
                        key={pin.id}
                        className="pin"
                        style={{
                            left: `${pin.x}%`,
                            top: `${pin.y}%`
                        }}
                        title={pin.nome}
                    >
                        📍
                    </div>
                ))}

            </div>

        </div>
    );
}