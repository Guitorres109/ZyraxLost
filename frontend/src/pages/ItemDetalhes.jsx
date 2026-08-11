import { useEffect, useState } from "react"
import { useNavigate, useParams } from "react-router-dom"
import Navbar from "../components/Navbar"
import { api, API_URL } from "../services/api"
import "../style/pages/ItemDetalhes.css"
import Modal from "../components/Modal"


function ItemDetalhes() {
    const { tipo, id } = useParams()
    const navigate = useNavigate()
    const [modalAberto, setModalAberto] = useState(false)

    const [item, setItem] = useState(null)
    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(false)
    const [imageError, setImageError] = useState(false)

    useEffect(() => {
        async function carregarItem() {
            setLoading(true)
            setError(false)

            try {
                const endpoint =
                    tipo === "encontrado"
                        ? `/itens-encontrados/${id}`
                        : `/itens-perdidos/${id}`

                const data = await api("GET", endpoint)

                if (!data) {
                    setError(true)
                    return
                }

                setItem({
                    ...data,
                    tipo:
                        tipo === "encontrado"
                            ? "Encontrado"
                            : "Perdido",
                    pessoa:
                        tipo === "encontrado"
                            ? data.pessoa_encontrou
                            : data.pessoa_perdeu,
                    data:
                        tipo === "encontrado"
                            ? data.data_encontro
                            : data.data_perda,
                })
            } catch (err) {
                console.error(err)
                setError(true)
            } finally {
                setLoading(false)
            }
        }

        carregarItem()
    }, [id, tipo])

    const formatarData = (data) => {
        if (!data) return "Data não informada"

        const date = new Date(data)

        if (Number.isNaN(date.getTime())) {
            return data
        }

        return date.toLocaleDateString("pt-BR", {
            day: "2-digit",
            month: "long",
            year: "numeric",
        })
    }

    if (loading) {
        return (
            <>
                <Navbar />

                <main className="item-detalhes">
                    <div className="item-loading">
                        <div className="loading-spinner"></div>
                        <p>Carregando item...</p>
                    </div>
                </main>
            </>
        )
    }

    if (error || !item) {
        return (
            <>
                <Navbar />

                <main className="item-detalhes">
                    <div className="item-error">
                        <div className="error-icon">
                            <i className="bi bi-search"></i>
                        </div>

                        <h1>Item não encontrado</h1>

                        <p>
                            Não foi possível encontrar o item
                            solicitado.
                        </p>

                        <button onClick={() => navigate("/")}>
                            <i className="bi bi-arrow-left"></i>
                            Voltar para o feed
                        </button>
                    </div>
                </main>
            </>
        )
    }

    const isFound = item.tipo === "Encontrado"

    const fotoUrl = item.foto
        ? `${API_URL}/uploads/${item.foto}`
        : null

    const primeiraLetra = item.pessoa
        ? item.pessoa.charAt(0).toUpperCase()
        : "?"

    return (
        <>
            <Navbar />

            <main className="item-detalhes">
                <div className="item-container">

                    {/* Voltar */}
                    <button
                        className="back-button"
                        onClick={() => navigate(-1)}
                    >
                        <i className="bi bi-arrow-left"></i>
                        Voltar
                    </button>

                    <div className="item-card">

                        {/* Imagem */}
                        <div
                            className={
                                isFound
                                    ? "item-image found-image"
                                    : "item-image lost-image"
                            }
                        >
                            {fotoUrl && !imageError ? (
                                <img
                                    src={fotoUrl}
                                    alt={item.titulo}
                                    onError={() =>
                                        setImageError(true)
                                    }
                                />
                            ) : (
                                <div className="image-placeholder">
                                    <i className="bi bi-image"></i>

                                    <span>
                                        {item.categoria ||
                                            "Item"}
                                    </span>
                                </div>
                            )}

                            <span
                                className={
                                    isFound
                                        ? "item-status found-status"
                                        : "item-status lost-status"
                                }
                            >
                                {isFound ? (
                                    <>
                                        <i className="bi bi-check-circle-fill"></i>
                                        Encontrado
                                    </>
                                ) : (
                                    <>
                                        <i className="bi bi-exclamation-circle-fill"></i>
                                        Perdido
                                    </>
                                )}
                            </span>
                        </div>

                        {/* Informações */}
                        <div className="item-content">

                            <span className="item-category">
                                {item.categoria || "Outros"}
                            </span>

                            <h1>{item.titulo}</h1>

                            <p className="item-description">
                                {item.descricao ||
                                    "Nenhuma descrição informada."}
                            </p>

                            {/* Pessoa */}
                            <div className="item-user">
                                <div className="user-avatar">
                                    {primeiraLetra}
                                </div>

                                <div>
                                    <span>
                                        Publicado por
                                    </span>

                                    <strong>
                                        {item.pessoa ||
                                            "Usuário"}
                                    </strong>
                                </div>
                            </div>

                            {/* Informações */}
                            <div className="item-info">

                                <div className="info-item">
                                    <div className="info-icon">
                                        <i className="bi bi-geo-alt-fill"></i>
                                    </div>

                                    <div>
                                        <span>Local</span>

                                        <strong>
                                            {item.local ||
                                                "Não informado"}
                                        </strong>
                                    </div>
                                </div>

                                <div className="info-item">
                                    <div className="info-icon">
                                        <i className="bi bi-calendar3"></i>
                                    </div>

                                    <div>
                                        <span>
                                            {isFound
                                                ? "Encontrado em"
                                                : "Perdido em"}
                                        </span>

                                        <strong>
                                            {formatarData(
                                                item.data
                                            )}
                                        </strong>
                                    </div>
                                </div>

                                <div className="info-item">
                                    <div className="info-icon">
                                        <i className="bi bi-clock"></i>
                                    </div>

                                    <div>
                                        <span>
                                            Publicado em
                                        </span>

                                        <strong>
                                            {formatarData(
                                                item.createdAt
                                            )}
                                        </strong>
                                    </div>
                                </div>

                            </div>

                            {/* Botão de contato */}
                            <button
                                className="contact-button"
                                onClick={() => setModalAberto(true)}
                            >
                                {isFound
                                    ? "Esse objeto é meu"
                                    : "Encontrei este objeto"}

                                <i className="bi bi-arrow-right"></i>
                            </button>

                        </div>
                    </div>
                </div>
            <Modal
                isOpen={modalAberto}
                onClose={() => setModalAberto(false)}
                item={item}
                modo={isFound ? "perdeu" : "encontrou"}
                onSubmit={async (dados) => {
                    console.log("Dados enviados:", dados)
                }}
            />
            </main>
        </>
    )
}

export default ItemDetalhes