import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";
import Navbar from "../components/Navbar";
import { API_URL } from "../services/api";
import "../style/pages/Perfil.css";

function Perfil() {
    const { id } = useParams();
    const navigate = useNavigate();

    const [usuario, setUsuario] = useState(null);
    const [itensPerdidos, setItensPerdidos] = useState([]);
    const [itensEncontrados, setItensEncontrados] = useState([]);

    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState("");

    useEffect(() => {
        async function carregarPerfil() {
            try {
                setCarregando(true);
                setErro("");

                const [
                    usuarioResponse,
                    perdidosResponse,
                    encontradosResponse
                ] = await Promise.all([
                    fetch(`${API_URL}/usuarios/${id}`),
                    fetch(`${API_URL}/itens-perdidos`),
                    fetch(`${API_URL}/itens-encontrados`)
                ]);

                const usuarioData = await usuarioResponse.json();
                const perdidosData = await perdidosResponse.json();
                const encontradosData = await encontradosResponse.json();

                if (!usuarioResponse.ok) {
                    throw new Error(
                        usuarioData.erro ||
                        "Não foi possível encontrar o usuário."
                    );
                }

                if (!perdidosResponse.ok) {
                    throw new Error(
                        perdidosData.erro ||
                        "Não foi possível carregar os itens perdidos."
                    );
                }

                if (!encontradosResponse.ok) {
                    throw new Error(
                        encontradosData.erro ||
                        "Não foi possível carregar os itens encontrados."
                    );
                }

                setUsuario(usuarioData);

                const perdidos = Array.isArray(perdidosData)
                    ? perdidosData
                    : [];

                const encontrados = Array.isArray(encontradosData)
                    ? encontradosData
                    : [];

                /*
                 * Aceita tanto:
                 *
                 * usuarioId
                 * usuario_id
                 * usuario
                 * id_usuario
                 *
                 * Caso seu banco use outro nome, altere aqui.
                 */

                const pertenceAoUsuario = (item) => {
                    const autorId =
                        item.usuarioId ??
                        item.usuario_id ??
                        item.id_usuario ??
                        item.usuario?.id;

                    return String(autorId) === String(id);
                };

                setItensPerdidos(
                    perdidos.filter(pertenceAoUsuario)
                );

                setItensEncontrados(
                    encontrados.filter(pertenceAoUsuario)
                );

            } catch (error) {
                console.error(error);

                setErro(
                    error?.message ||
                    "Ocorreu um erro ao carregar o perfil."
                );
            } finally {
                setCarregando(false);
            }
        }

        if (id) {
            carregarPerfil();
        }
    }, [id]);

    const itens = useMemo(() => {
        const perdidos = itensPerdidos.map((item) => ({
            ...item,
            tipo: "perdido"
        }));

        const encontrados = itensEncontrados.map((item) => ({
            ...item,
            tipo: "encontrado"
        }));

        return [...perdidos, ...encontrados].sort(
            (a, b) =>
                new Date(b.created_at || b.createdAt || 0) -
                new Date(a.created_at || a.createdAt || 0)
        );
    }, [itensPerdidos, itensEncontrados]);

    function obterNomeUsuario() {
        if (!usuario?.nome) {
            return "Usuário";
        }

        return usuario.nome;
    }

    function obterInicial() {
        return obterNomeUsuario()
            .charAt(0)
            .toUpperCase();
    }

    function obterFotoUsuario() {
        if (!usuario?.foto) {
            return null;
        }

        if (
            usuario.foto.startsWith("http://") ||
            usuario.foto.startsWith("https://")
        ) {
            return usuario.foto;
        }

        return `${API_URL}/${usuario.foto.replace(/^\/+/, "")}`;
    }

    function obterFotoItem(item) {
        const foto =
            item.foto ||
            item.imagem ||
            item.foto_url ||
            item.imagem_url;

        if (!foto) {
            return null;
        }

        if (
            foto.startsWith("http://") ||
            foto.startsWith("https://")
        ) {
            return foto;
        }

        return `${API_URL}/${foto.replace(/^\/+/, "")}`;
    }

    function obterData(item) {
        const data =
            item.data_perda ||
            item.data_encontro ||
            item.dataPerda ||
            item.dataEncontro;

        if (!data) {
            return "Data não informada";
        }

        return new Date(`${data}T00:00:00`).toLocaleDateString(
            "pt-BR"
        );
    }

    if (carregando) {
        return (
            <>
                <Helmet>
                    <title>Zyrax Lost | Carregando perfil</title>
                </Helmet>

                <Navbar />

                <main className="perfil-page">
                    <div className="perfil-container">

                        <div className="perfil-card perfil-skeleton-card">

                            <div className="perfil-skeleton-avatar skeleton"></div>

                            <div className="perfil-skeleton-info">
                                <div className="perfil-skeleton-name skeleton"></div>
                                <div className="perfil-skeleton-line skeleton"></div>
                                <div className="perfil-skeleton-line-small skeleton"></div>
                            </div>

                        </div>

                        <div className="perfil-skeleton-posts">
                            {[1, 2].map((item) => (
                                <div
                                    className="perfil-item-skeleton skeleton"
                                    key={item}
                                ></div>
                            ))}
                        </div>

                    </div>
                </main>
            </>
        );
    }

    if (erro) {
        return (
            <>
                <Helmet>
                    <title>Zyrax Lost | Perfil</title>
                </Helmet>

                <Navbar />

                <main className="perfil-page">
                    <div className="perfil-container">

                        <div className="perfil-empty error-state">

                            <div className="perfil-empty-icon">
                                <i className="fa-solid fa-circle-exclamation"></i>
                            </div>

                            <h2>Não foi possível carregar o perfil</h2>

                            <p>{erro}</p>

                            <button
                                type="button"
                                onClick={() => navigate(-1)}
                            >
                                Voltar
                            </button>

                        </div>

                    </div>
                </main>
            </>
        );
    }

    return (
        <>
            <Helmet>
                <title>
                    {obterNomeUsuario()} | Zyrax Lost
                </title>

                <meta
                    name="description"
                    content={`Perfil de ${obterNomeUsuario()} no Zyrax Lost.`}
                />
            </Helmet>

            <Navbar />

            <main className="perfil-page">

                <div className="perfil-container">

                    {/* =========================
                        PERFIL
                    ========================= */}

                    <section className="perfil-card">

                        <div className="perfil-avatar">

                            {obterFotoUsuario() ? (
                                <img
                                    src={obterFotoUsuario()}
                                    alt={`Foto de ${obterNomeUsuario()}`}
                                />
                            ) : (
                                obterInicial()
                            )}

                        </div>

                        <div className="perfil-info">

                            <span className="perfil-eyebrow">
                                Perfil de usuário
                            </span>

                            <h1>
                                {obterNomeUsuario()}
                            </h1>

                            {usuario?.email && (
                                <p className="perfil-email">
                                    <i className="fa-solid fa-envelope"></i>
                                    {usuario.email}
                                </p>
                            )}

                            {usuario?.turma && (
                                <p className="perfil-turma">
                                    <i className="fa-solid fa-graduation-cap"></i>
                                    {usuario.turma}
                                </p>
                            )}

                        </div>

                        <div className="perfil-stats">

                            <div className="perfil-stat">
                                <strong>
                                    {itens.length}
                                </strong>

                                <span>
                                    Publicações
                                </span>
                            </div>

                            <div className="perfil-stat lost">
                                <strong>
                                    {itensPerdidos.length}
                                </strong>

                                <span>
                                    Perdidos
                                </span>
                            </div>

                            <div className="perfil-stat found">
                                <strong>
                                    {itensEncontrados.length}
                                </strong>

                                <span>
                                    Encontrados
                                </span>
                            </div>

                        </div>

                    </section>


                    {/* =========================
                        PUBLICAÇÕES
                    ========================= */}

                    <header className="perfil-header">

                        <div>
                            <span className="perfil-section-eyebrow">
                                Atividade
                            </span>

                            <h2>
                                Publicações
                            </h2>

                            <p>
                                Itens publicados por {obterNomeUsuario()}.
                            </p>
                        </div>

                    </header>


                    {itens.length === 0 ? (
                        <div className="perfil-empty">

                            <div className="perfil-empty-icon">
                                <i className="fa-solid fa-box-open"></i>
                            </div>

                            <h2>
                                Nenhuma publicação
                            </h2>

                            <p>
                                Este usuário ainda não publicou
                                nenhum item.
                            </p>

                        </div>
                    ) : (
                        <div className="perfil-posts">

                            {itens.map((item) => {

                                const foto = obterFotoItem(item);

                                return (
                                    <article
                                        className="perfil-post"
                                        key={`${item.tipo}-${item.id}`}
                                        onClick={() =>
                                            navigate(
                                                `/item/${item.tipo}/${item.id}`
                                            )
                                        }
                                    >

                                        <div
                                            className={
                                                `perfil-post-image ${item.tipo === "perdido"
                                                    ? "perfil-lost-image"
                                                    : "perfil-found-image"
                                                }`
                                            }
                                        >

                                            {foto ? (
                                                <img
                                                    src={foto}
                                                    alt={item.titulo}
                                                    loading="lazy"
                                                />
                                            ) : (
                                                <div className="perfil-image-placeholder">

                                                    <i
                                                        className={
                                                            item.tipo === "perdido"
                                                                ? "fa-solid fa-magnifying-glass"
                                                                : "fa-solid fa-hand-holding-heart"
                                                        }
                                                    ></i>

                                                </div>
                                            )}

                                            <span
                                                className={
                                                    `perfil-status ${item.tipo === "perdido"
                                                        ? "perfil-lost-status"
                                                        : "perfil-found-status"
                                                    }`
                                                }
                                            >
                                                <i
                                                    className={
                                                        item.tipo === "perdido"
                                                            ? "fa-solid fa-circle-exclamation"
                                                            : "fa-solid fa-circle-check"
                                                    }
                                                ></i>

                                                {item.tipo === "perdido"
                                                    ? "Perdido"
                                                    : "Encontrado"}
                                            </span>

                                        </div>

                                        <div className="perfil-post-content">

                                            <span className="perfil-category">
                                                {item.categoria || "Outros"}
                                            </span>

                                            <h3>
                                                {item.titulo}
                                            </h3>

                                            <p>
                                                {item.descricao}
                                            </p>

                                            <div className="perfil-post-info">

                                                <span>
                                                    <i className="fa-solid fa-location-dot"></i>
                                                    {item.local || "Local não informado"}
                                                </span>

                                                <span>
                                                    <i className="fa-regular fa-calendar"></i>
                                                    {obterData(item)}
                                                </span>

                                            </div>

                                        </div>

                                    </article>
                                );
                            })}

                        </div>
                    )}

                </div>

            </main>
        </>
    );
}

export default Perfil;