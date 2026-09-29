import { useState } from "react";
import "../../style/Pages/Locais.css";

export default function Locais() {
    const [pins, setPins] = useState([]);

    function adicionarPin(e) {
        const mapa = e.currentTarget.getBoundingClientRect();

        // Posição do clique em porcentagem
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