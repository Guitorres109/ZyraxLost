import { useEffect, useState } from "react";
import { api } from "../../services/api";
import { API_URL } from "../../services/api";
import { Link } from "react-router-dom"
export const FRONTEND_URL = import.meta.env.VITE_FRONTEND_URL;
import "../../style/Pages/Itens.css";

export default function ItensEncontrados() {
    const [itens, setItens] = useState([]);
    const [tokens, setTokens] = useState({});
    const [gerandoToken, setGerandoToken] = useState({});
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState("");

    useEffect(() => {
        async function carregarItens() {
            try {
                setCarregando(true);
                setErro("");

                const resposta = await api(
                    "GET",
                    "/itens-encontrados"
                );

                const lista = Array.isArray(resposta)
                    ? resposta
                    : [];

                setItens(lista);

                // Busca o token de cada item individualmente.
                const resultados = await Promise.all(
                    lista.map(async (item) => {
                        const id = item._id ?? item.id;

                        if (id == null) {
                            return null;
                        }

                        try {
                            const tokenResposta = await api(
                                "GET",
                                `/itens-encontrados/retirar/token/${id}`
                            );

                            return {
                                id: String(id),
                                token:
                                    tokenResposta.item_token ??
                                    tokenResposta.token ??
                                    null
                            };
                        } catch (error) {
                            // console.error(
                            //     `Erro ao buscar token do item ${id}:`,
                            //     error
                            // );

                            return {
                                id: String(id),
                                token: null
                            };
                        }
                    })
                );

                const mapaTokens = {};

                resultados.forEach((resultado) => {
                    if (resultado) {
                        mapaTokens[resultado.id] = resultado.token;
                    }
                });

                setTokens(mapaTokens);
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

    async function buscarToken(id) {
        try {
            const resposta = await api(
                "GET",
                `/itens-encontrados/retirar/token/${id}`
            );
            setItemToken(resposta.item_token || null);
        } catch (error) {
            console.error("Erro ao buscar token:", error);
        }
    }

    async function criarToken(id) {
        if (id == null) return;

        const chave = String(id);

        try {
            setGerandoToken((anterior) => ({
                ...anterior,
                [chave]: true
            }));

            const resposta = await api(
                "POST",
                `/itens-encontrados/token/gerar/${id}`
            );

            const token =
                resposta.token ??
                resposta.item_token ??
                null;

            if (!token) {
                throw new Error(
                    "O servidor não retornou o token gerado."
                );
            }

            setTokens((anterior) => ({
                ...anterior,
                [chave]: token
            }));
        } catch (error) {
            console.error("Erro ao criar token:", error);

            alert(
                error.message ||
                "Não foi possível gerar o token."
            );
        } finally {
            setGerandoToken((anterior) => ({
                ...anterior,
                [chave]: false
            }));
        }

    }

    const caminhoImagem = `${API_URL}/uploads/`

    if (carregando) {
        return (
            <main className="itens-encontrados">
                <div className="itens-loading">
                    <div className="itens-spinner"></div>

                    <p>
                        Carregando itens encontrados...
                    </p>
                </div>
            </main>
        );
    }

    if (erro) {
        return (
            <main className="itens-encontrados">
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
        <main className="itens-encontrados">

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
                            to={`${FRONTEND_URL}/item/encontrado/${item.id}`}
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
                                            <strong>Encontrado em:</strong>{" "}
                                            {new Date(item.data_encontro).toLocaleDateString("pt-BR") || "Não informado"}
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
                                            Encontrado por
                                        </span>

                                        <span className="item-found-name">
                                            {item.pessoa_encontrou?.nome ||
                                                "Usuário não informado"}
                                        </span>

                                    </div>

                                </div>
                                <div className="token-area">
                                    {(() => {
                                        const id = item._id ?? item.id;
                                        const chave = String(id);
                                        const token = tokens[chave];

                                        return (
                                            <div className="item-token-area">
                                                {token ? (
                                                    <div className="item-token">
                                                        <strong>{token}</strong>
                                                    </div>
                                                ) : (
                                                    <button
                                                        type="button"
                                                        className="item-token-area-button"
                                                        onClick={() => criarToken(id)}
                                                        disabled={id == null || gerandoToken[chave]}
                                                    >
                                                        {gerandoToken[chave]
                                                            ? "Gerando..."
                                                            : "Gerar Token"}
                                                    </button>
                                                )}
                                            </div>
                                        );
                                    })()}
                                </div>

                            </div>

                        </Link>

                    ))}

                </section>

            )}

        </main>
    );
}
