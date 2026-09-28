import { useEffect, useState } from "react";
import { api } from "../../services/api";
import "../../style/Pages/Itens.css"

export default function ItensEncontrados() {
    const [itens, setItens] = useState([]);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState("");

    useEffect(() => {
        async function carregarItens() {
            try {
                setCarregando(true);

                const resposta = await api("GET", "/itens-encontrados");

                setItens(Array.isArray(resposta) ? resposta : []);
            } catch (error) {
                console.error(error);
                setErro(error.message || "Não foi possível carregar os itens.");
            } finally {
                setCarregando(false);
            }
        }

        carregarItens();
    }, []);

    if (carregando) {
        return <h1>Carregando itens encontrados...</h1>;
    }

    if (erro) {
        return <p>{erro}</p>;
    }

    return (
        <main>
            {itens.length === 0 ? (
                <p>Nenhum item encontrado.</p>
            ) : (
                <section>
                    {itens.map((item) => (
                        <article key={item._id || item.id}>
                            <h2>{item.titulo}</h2>

                            <p>
                                <strong>Categoria:</strong>{" "}
                                {item.categoria}
                            </p>

                            <p>
                                <strong>Descrição:</strong>{" "}
                                {item.descricao}
                            </p>

                            <p>
                                <strong>Local:</strong>{" "}
                                {item.local}
                            </p>

                            <p>
                                <strong>Data:</strong>{" "}
                                {item.data_encontro}
                            </p>

                            <p>
                                <strong>Encontrado por:</strong>{" "}
                                {item.pessoa_encontrou?.nome}
                            </p>

                            {item.foto && (
                                <img
                                    src={`${import.meta.env.VITE_API_URL}/${item.foto}`}
                                    alt={item.titulo}
                                />
                            )}
                        </article>
                    ))}
                </section>
            )}
        </main>
    );
}
