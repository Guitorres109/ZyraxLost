
import { useEffect, useState, useRef } from "react";
import { useNavigate } from "react-router-dom";
import socket from "../services/socket";
import "../style/components/RetiradaConcluida.css";

export default function RetiradaConcluida({ usuario }) {
    const [visivel, setVisivel] = useState(false);
    const timeoutRef = useRef(null);
    const navigate = useNavigate();

    useEffect(() => {
        function retiradaConcluida(dados) {
            // Se chegar outro evento, reinicia a contagem.
            clearTimeout(timeoutRef.current);

            console.log("Retirada confirmada:", dados);

            setVisivel(true);

            timeoutRef.current = setTimeout(() => {
                setVisivel(false);
                navigate("/");
            }, 5000);
        }

        socket.on("RETIRADA_CONCLUIDA", retiradaConcluida);

        return () => {
            socket.off("RETIRADA_CONCLUIDA", retiradaConcluida);
            clearTimeout(timeoutRef.current);
        };
    }, [navigate]);

    function continuar() {
        clearTimeout(timeoutRef.current);
        setVisivel(false);
        navigate("/");
    }

    if (!visivel) return null;

    return (
        <div className="retirada-overlay">
            <div className="retirada-concluida-content">
                <div className="retirada-check">
                  <i class="bi bi-shield-fill-check "></i>
                </div>

                <h1>Retirada concluída!</h1>

                <p>
                    O item foi retirado com sucesso!
                    Obrigado por utilizar o ZyraxLost.
                </p>

                <div className="retirada-progresso">
                    <span />
                </div>

                <small>
                    Você será redirecionado para a página inicial...
                </small>

                <button onClick={continuar}>
                    Continuar
                </button>
            </div>
        </div>
    );
}