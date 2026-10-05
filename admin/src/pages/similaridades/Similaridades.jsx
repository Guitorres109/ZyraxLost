import { useEffect, useState } from "react";
import { api } from "../../services/api";
import "../../style/Pages/Similaridades.css";

export default function Similaridades() {
    const [similaridades, setSimilaridades] = useState([]);
    const [loading, setLoading] = useState(true);
    const [erro, setErro] = useState("");
    const [tokens, setTokens] = useState({});

    useEffect(() => {
        carregarSimilaridades();
    }, []);

    useEffect(() => {
        const carregarTokens = async () => {
            const novosTokens = {};

            for (const similaridade of similaridades) {
                const id = similaridade.itemEncontrado.id;
                novosTokens[id] = await getToken(id);
            }

            setTokens(novosTokens);
        };

        if (similaridades.length > 0) {
            carregarTokens();
        }
    }, [similaridades]);

    async function carregarSimilaridades() {
        try {
            setLoading(true);
            setErro("");

            // Altere a rota caso sua API utilize outro endpoint.
            const data = await api("GET", "/similaridades");

            setSimilaridades(Array.isArray(data) ? data : []);
        } catch (error) {
            console.error("Erro ao carregar similaridades:", error);
            setErro(error.message || "Não foi possível carregar as similaridades.");
        } finally {
            setLoading(false);
        }
    }

    function formatarData(data) {
        if (!data) return "Data não informada";

        const partes = data.split("-");

        if (partes.length === 3) {
            return `${partes[2]}/${partes[1]}/${partes[0]}`;
        }

        return data;
    }

    function getFoto(item) {
        if (!item?.foto) return null;

        // Caso a API já retorne uma URL completa
        if (
            item.foto.startsWith("http://") ||
            item.foto.startsWith("https://") ||
            item.foto.startsWith("data:")
        ) {
            return item.foto;
        }

        // Caso a imagem seja servida pela própria API
        return `${import.meta.env.VITE_API_URL}/uploads/${item.foto.replace(/^\/+/, "")}`;
    }

    function renderImagem(item, tipo) {
        const foto = getFoto(item);

        if (!foto) {
            return (
                <div className="similaridade-image-placeholder">
                    <i className="fa-solid fa-image"></i>
                </div>
            );
        }

        return (
            <img
                className="similaridade-image"
                src={foto}
                alt={`${tipo}: ${item?.titulo || "Item"}`}
                onError={(event) => {
                    event.currentTarget.style.display = "none";
                    event.currentTarget.nextElementSibling.style.display = "flex";
                }}
            />
        );
    }

    async function getToken(id){
        const data = await api("GET", `/itens-encontrados/retirar/token/${id}`)
        return data.item_token
    }

    function SimilaridadeBadge({ valor }) {
        const porcentagem = Number(valor) || 0;

        let classe = "similaridade-baixa";

        if (porcentagem >= 80) {
            classe = "similaridade-alta";
        } else if (porcentagem >= 50) {
            classe = "similaridade-media";
        }

        return (
            <div className={`similaridade-badge ${classe}`}>
                <i className="fa-solid fa-link"></i>

                <strong>{porcentagem}%</strong>

                <span>similaridade</span>
            </div>
        );
    }

    function ItemCard({ item, tipo, data, icon }) {
        return (
            <article className="similaridade-item">
                <div className="similaridade-item-image">
                    {renderImagem(item, tipo)}

                    <div
                        className="similaridade-image-placeholder"
                        style={{ display: "none" }}
                    >
                        <i className="fa-solid fa-image"></i>
                    </div>

                    <span className="similaridade-tipo">
                        <i className={`${icon}`}></i>
                        {tipo}
                    </span>
                </div>

                <div className="similaridade-item-content">
                    <span className="similaridade-item-id">
                        #{item?.id ?? item?._id}
                    </span>

                    <h2>{item?.titulo || "Item sem título"}</h2>

                    <p className="similaridade-description">
                        {item?.descricao || "Sem descrição informada."}
                    </p>

                    <div className="similaridade-info">
                        <div className="similaridade-info-row">
                            <i className="bi bi-tag-fill"></i>
                            <span>
                                <strong>Categoria:</strong>{" "}
                                {item?.categoria || "Não informada"}
                            </span>
                        </div>

                        <div className="similaridade-info-row">
                            <i className="bi bi-geo-alt-fill item-info-icon"></i>
                            <span>
                                <strong>Local:</strong>{" "}
                                {item?.local || "Não informado"}
                            </span>
                        </div>

                        <div className="similaridade-info-row">
                            <i className="bi bi-calendar-event-fill item-info-icon"></i>
                            <span>
                                <strong>Data:</strong>{" "}
                                {formatarData(data)}
                            </span>
                        </div>
                    </div>

                    {item?.pessoa_perdeu && (
                        <div className="similaridade-pessoa">
                            <div className="similaridade-avatar">
                                <i className="bi bi-person-fill"></i>
                            </div>

                            <div>
                                <strong>{item.pessoa_perdeu.nome}</strong>
                                <span>
                                    {item.pessoa_perdeu.turma
                                        ? `${item.pessoa_perdeu.turma.nome} | ${item.pessoa_perdeu.turma.docentes}`
                                        : item.pessoa_perdeu.username}
                                </span>
                            </div>
                        </div>
                    )}

                    {item?.pessoa_encontrou && (
                        <div className="similaridade-pessoa">
                            <div className="similaridade-avatar">
                                <i className="bi bi-person-fill"></i>
                            </div>

                            <div>
                                <strong>{item.pessoa_encontrou.nome}</strong>
                                <span>
                                    {item.pessoa_encontrou.turma
                                        ? `${item.pessoa_encontrou.turma.nome} | ${item.pessoa_encontrou.turma.docentes}`
                                        : item.pessoa_encontrou.username}
                                </span>
                            </div>
                        </div>
                    )}
                </div>
            </article>
        );
    }

    return (
        <main className="similaridades">

            {loading && (
                <div className="similaridades-state">
                    <i className="fa-solid fa-spinner fa-spin"></i>
                    <p>Carregando similaridades...</p>
                </div>
            )}

            {!loading && erro && (
                <div className="similaridades-state similaridades-error">
                    <i className="fa-solid fa-circle-exclamation"></i>

                    <h2>Não foi possível carregar</h2>

                    <p>{erro}</p>

                    <button onClick={carregarSimilaridades}>
                        <i className="fa-solid fa-rotate"></i>
                        Tentar novamente
                    </button>
                </div>
            )}

            {!loading && !erro && similaridades.length === 0 && (
                <div className="similaridades-state">
                    <i className="bi bi-exclamation-circle-fill"></i>

                    <h2>Nenhuma similaridade encontrada</h2>

                    <p>
                        Ainda não existem itens perdidos e encontrados com
                        características semelhantes.
                    </p>
                </div>
            )}

            {!loading && !erro && similaridades.length > 0 && (
                <section className="similaridades-list">
                    {similaridades.map((similaridade, index) => {
                        const perdido = similaridade.itemPerdido;
                        const encontrado = similaridade.itemEncontrado;
                        const token = tokens[encontrado.id];

                        return (
                            <article
                                className="similaridade-card"
                                key={`${perdido?._id}-${encontrado?._id}-${index}`}
                            >
                                <div className="similaridade-card-header">
                                    <div>
                                        <span>Possível correspondência</span>
                                        <h2>
                                            Item perdido × Item encontrado
                                        </h2>
                                    </div>

                                    <SimilaridadeBadge
                                        valor={similaridade.similaridade}
                                    />
                                </div>

                                <div className="similaridade-comparacao">
                                    <ItemCard
                                        item={perdido}
                                        tipo="Perdido"
                                        data={perdido?.data_perda}
                                        icon="bi bi-info-circle-fill"
                                    />

                                    <div className="similaridade-conector">
                                        <div className="similaridade-conector-line"></div>

                                        <div className="similaridade-conector-icon">
                                            <i class="bi bi-link-45deg"></i>
                                        </div>

                                        <div className="similaridade-conector-line"></div>
                                    </div>

                                    <ItemCard
                                        item={encontrado}
                                        tipo="Encontrado"
                                        data={encontrado?.data_encontro}
                                        icon="bi bi-check-circle-fill"
                                    />
                                </div>
                                <div>
                                    {(token) &&
                                        <div className="token-container">
                                            <p>Token de retirada</p>
                                            <h2>{token}</h2>
                                        </div>
                                    }
                                    <div className="similaridade-detalhes">
                                        <div>
                                            <i className="bi bi-card-heading"></i>
                                            <span>
                                                <strong>Título:</strong>{" "}
                                                {similaridade.titulo}%
                                            </span>
                                        </div>

                                        <div>
                                            <i className="bi bi-body-text"></i>
                                            <span>
                                                <strong>Descrição:</strong>{" "}
                                                {similaridade.descricao}%
                                            </span>
                                        </div>

                                        <div>
                                            <i className="bi bi-geo-alt-fill item-info-icon"></i>
                                            <span>
                                                <strong>Local:</strong>{" "}
                                                {similaridade.local}%
                                            </span>
                                        </div>

                                        <div>
                                            <i className="bi bi-calendar-event-fill item-info-icon"></i>
                                            <span>
                                                <strong>Data:</strong>{" "}
                                                {similaridade.data}%
                                            </span>
                                        </div>
                                    </div>
                                </div>

                            </article>
                        );
                    })}
                </section>
            )}
        </main>
    );
}