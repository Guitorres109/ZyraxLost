import { useEffect, useState } from "react";
import { api } from "../../services/api";
import { API_URL } from "../../services/api";
import { Link } from "react-router-dom"
export const FRONTEND_URL = import.meta.env.VITE_FRONTEND_URL;
import "../../style/Pages/Itens.css";

export default function ItensPerdidos() {
    const [itens, setItens] = useState([]);
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState("");

    useEffect(() => {
        async function carregarItens() {
            try {
                setCarregando(true);
                setErro("");

                const resposta = await api(
                    "GET",
                    "/itens-perdidos"
                );

                setItens(
                    Array.isArray(resposta)
                        ? resposta
                        : []
                );
            } catch (error) {
                console.error(error);

                setErro(
                    error.message ||
                    "Não foi possível carregar os itens."
                );
            } finally {
                setCarregando(false);
            }
        }

        carregarItens();
    }, []);

    const caminhoImagem = `${API_URL}/uploads/`

    if (carregando) {
        return (
            <main className="itens-perdidos">
                <div className="itens-loading">
                    <div className="itens-spinner"></div>

                    <p>
                        Carregando itens perdidos...
                    </p>
                </div>
            </main>
        );
    }

    if (erro) {
        return (
            <main className="itens-perdidos">
                <div className="itens-error">
                    <i className="bi bi-exclamation-circle"></i>

                    <h3>
                        Não foi possível carregar os itens
                    </h3>

                    <p>{erro}</p>
                </div>
            </main>
        );
    }

    return (
        <main className="itens-perdidos">

            {/* =================================================
                CABEÇALHO
            ================================================= */}

            {/* =================================================
                ITENS
            ================================================= */}

            {itens.length === 0 ? (

                <div className="itens-empty">

                    <div className="itens-empty-icon">
                        <i className="bi bi-box-seam"></i>
                    </div>

                    <h3>
                        Nenhum item encontrado
                    </h3>

                    <p>
                        Ainda não existem itens encontrados
                        cadastrados no sistema.
                    </p>

                </div>

            ) : (

                <section className="itens-grid">

                    {itens.map((item) => (

                        <Link
                            to={`${FRONTEND_URL}/item/perdido/${item.id}`}
                            className="item-card"
                            target="_blank"
                            key={item._id || item.id}
                        >

                            {/* =================================================
                                IMAGEM
                            ================================================= */}

                            <div className="item-image-container">

                                {item.foto ? (

                                    <img
                                        className="item-image"
                                        src={`${caminhoImagem}/${item.foto}`}
                                        alt={`Imagem de ${item.titulo}`}
                                    />

                                ) : (

                                    <div className="item-image-placeholder">
                                        <i className="bi bi-image"></i>
                                    </div>

                                )}

                                {item.categoria && (
                                    <span className="item-category">
                                        {item.categoria}
                                    </span>
                                )}

                            </div>

                            {/* =================================================
                                CONTEÚDO
                            ================================================= */}

                            <div className="item-content">

                                <div className="item-title-area">

                                    <span className="item-id">
                                        #{item._id || item.id}
                                    </span>

                                    <h2>
                                        {item.titulo}
                                    </h2>

                                </div>

                                <p className="item-description">
                                    {item.descricao || "Sem descrição."}
                                </p>

                                {/* =================================================
                                    INFORMAÇÕES
                                ================================================= */}

                                <div className="item-info">

                                    <div className="item-info-row">

                                        <i className="bi bi-geo-alt-fill item-info-icon"></i>

                                        <span>
                                            <strong>Local:</strong>{" "}
                                            {item.local || "Não informado"}
                                        </span>

                                    </div>

                                    <div className="item-info-row">

                                        <i className="bi bi-calendar-event-fill item-info-icon"></i>

                                        <span>
                                            <strong>Perdido em:</strong>{" "}
                                            {new Date(item.data_perda).toLocaleDateString("pt-BR") || "Não informado"}
                                        </span>

                                    </div>

                                </div>

                                {/* =================================================
                                    PESSOA
                                ================================================= */}

                                <div className="item-found-by">

                                    <div className="item-found-avatar">

                                        <i className="bi bi-person-fill"></i>

                                    </div>

                                    <div className="item-found-info">

                                        <span className="item-found-label">
                                            Perdido por
                                        </span>

                                        <span className="item-found-name">
                                            {item.pessoa_perdeu?.nome ||
                                                "Usuário não informado"}
                                        </span>

                                    </div>

                                </div>

                            </div>

                        </Link>

                    ))}

                </section>

            )}

        </main>
    );
}
