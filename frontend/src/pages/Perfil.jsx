import { useEffect, useMemo, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";

import Navbar from "../components/Navbar";
import { API_URL } from "../services/api";

import "../style/pages/Perfil.css";

function Perfil() {
    const { username } = useParams();
    const navigate = useNavigate();

    const [usuario, setUsuario] = useState(null);

    const [itensPerdidos, setItensPerdidos] = useState([]);
    const [itensEncontrados, setItensEncontrados] = useState([]);

    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState("");

    /*
     * =========================
     * CARREGAR PERFIL
     * =========================
     */

    useEffect(() => {
        let ativo = true;

        async function carregarPerfil() {
            try {
                setCarregando(true);
                setErro("");

                if (!username?.trim()) {
                    throw new Error("Usuário não informado.");
                }

                const usernameNormalizado =
                    username.trim().toLowerCase();

                /*
                 * Busca simultaneamente:
                 *
                 * - dados do usuário
                 * - itens perdidos
                 * - itens encontrados
                 */

                const [
                    usuarioResponse,
                    perdidosResponse,
                    encontradosResponse
                ] = await Promise.all([
                    fetch(
                        `${API_URL}/usuarios/social/${encodeURIComponent(
                            usernameNormalizado
                        )}`
                    ),

                    fetch(`${API_URL}/itens-perdidos`),

                    fetch(`${API_URL}/itens-encontrados`)
                ]);

                const usuarioData =
                    await usuarioResponse.json();

                const perdidosData =
                    await perdidosResponse.json();

                const encontradosData =
                    await encontradosResponse.json();

                /*
                 * =========================
                 * VALIDAR RESPOSTAS
                 * =========================
                 */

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

                if (!ativo) {
                    return;
                }

                setUsuario(usuarioData);

                /*
                 * Garante que as respostas sejam arrays.
                 */

                const perdidos = Array.isArray(perdidosData)
                    ? perdidosData
                    : [];

                const encontrados = Array.isArray(encontradosData)
                    ? encontradosData
                    : [];

                /*
                 * =========================
                 * FILTRAR PUBLICAÇÕES
                 * =========================
                 *
                 * Seus itens possuem esta estrutura:
                 *
                 * {
                 *     titulo: "...",
                 *     pessoa_perdeu: {
                 *         username: "pietropardim"
                 *     }
                 * }
                 *
                 * ou:
                 *
                 * {
                 *     titulo: "...",
                 *     pessoa_encontrou: {
                 *         username: "pietropardim"
                 *     }
                 * }
                 *
                 * Portanto, não devemos procurar
                 * usuarioId.
                 */

                const pertenceAoUsuario = (item, tipo) => {
                    const pessoa =
                        tipo === "perdido"
                            ? item.pessoa_perdeu
                            : item.pessoa_encontrou;

                    const usernamePublicacao =
                        pessoa?.username;

                    if (
                        typeof usernamePublicacao !== "string"
                    ) {
                        return false;
                    }

                    return (
                        usernamePublicacao
                            .trim()
                            .toLowerCase() ===
                        usernameNormalizado
                    );
                };

                /*
                 * Filtra itens perdidos.
                 */

                const meusItensPerdidos =
                    perdidos.filter((item) =>
                        pertenceAoUsuario(
                            item,
                            "perdido"
                        )
                    );

                /*
                 * Filtra itens encontrados.
                 */

                const meusItensEncontrados =
                    encontrados.filter((item) =>
                        pertenceAoUsuario(
                            item,
                            "encontrado"
                        )
                    );

                setItensPerdidos(meusItensPerdidos);
                setItensEncontrados(meusItensEncontrados);

            } catch (error) {
                console.error(
                    "Erro ao carregar perfil:",
                    error
                );

                if (!ativo) {
                    return;
                }

                setErro(
                    error?.message ||
                    "Ocorreu um erro ao carregar o perfil."
                );

            } finally {
                if (ativo) {
                    setCarregando(false);
                }
            }
        }

        carregarPerfil();

        return () => {
            ativo = false;
        };
    }, [username]);


    /*
     * =========================
     * JUNTAR PUBLICAÇÕES
     * =========================
     */

    const itens = useMemo(() => {
        const perdidos = itensPerdidos.map((item) => ({
            ...item,
            tipo: "perdido"
        }));

        const encontrados = itensEncontrados.map((item) => ({
            ...item,
            tipo: "encontrado"
        }));

        return [
            ...perdidos,
            ...encontrados
        ].sort((a, b) => {
            const dataA =
                a.createdAt ||
                a.created_at ||
                0;

            const dataB =
                b.createdAt ||
                b.created_at ||
                0;

            return (
                new Date(dataB) -
                new Date(dataA)
            );
        });
    }, [
        itensPerdidos,
        itensEncontrados
    ]);


    /*
     * =========================
     * UTILITÁRIOS
     * =========================
     */

    function obterNomeUsuario() {
        return usuario?.nome || "Usuário";
    }

    function obterInicial() {
        return obterNomeUsuario()
            .charAt(0)
            .toUpperCase();
    }

    function obterFotoUsuario() {
    const foto = usuario?.foto;

    if (!foto || typeof foto !== "string") {
        return null;
    }

    const fotoLimpa = foto.trim();

    if (!fotoLimpa) {
        return null;
    }

    // Já é uma URL completa
    if (
        fotoLimpa.startsWith("http://") ||
        fotoLimpa.startsWith("https://")
    ) {
        return fotoLimpa;
    }

    // Já possui o caminho /uploads
    if (fotoLimpa.startsWith("/uploads/")) {
        return `${API_URL}${fotoLimpa}`;
    }

    // Possui "uploads/" sem a barra inicial
    if (fotoLimpa.startsWith("uploads/")) {
        return `${API_URL}/${fotoLimpa}`;
    }

    // Apenas o caminho/nome da foto
    return `${API_URL}/uploads/${fotoLimpa.replace(/^\/+/, "")}`;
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

        return `${API_URL}/uploads/${foto.replace(
            /^\/+/,
            ""
        )}`;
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

        /*
         * Se já vier como data completa,
         * tenta converter diretamente.
         */

        const dataFormatada =
            new Date(
                data.includes("T")
                    ? data
                    : `${data}T00:00:00`
            );

        if (
            Number.isNaN(
                dataFormatada.getTime()
            )
        ) {
            return "Data não informada";
        }

        return dataFormatada.toLocaleDateString(
            "pt-BR"
        );
    }


    /*
     * =========================
     * CARREGANDO
     * =========================
     */

    if (carregando) {
        return (
            <>
                <Helmet>
                    <title>
                        Zyrax Lost | Carregando perfil
                    </title>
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
                                />
                            ))}

                        </div>

                    </div>

                </main>
            </>
        );
    }


    /*
     * =========================
     * ERRO
     * =========================
     */

    if (erro) {
        return (
            <>
                <Helmet>
                    <title>
                        Zyrax Lost | Perfil
                    </title>
                </Helmet>

                <Navbar />

                <main className="perfil-page">

                    <div className="perfil-container">

                        <div className="perfil-empty error-state">

                            <div className="perfil-empty-icon">
                                <i className="fa-solid fa-circle-exclamation"></i>
                            </div>

                            <h2>
                                Não foi possível carregar o perfil
                            </h2>

                            <p>
                                {erro}
                            </p>

                            <button
                                type="button"
                                onClick={() =>
                                    navigate(-1)
                                }
                            >
                                Voltar
                            </button>

                        </div>

                    </div>

                </main>
            </>
        );
    }


    /*
     * =========================
     * PERFIL
     * =========================
     */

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
                        CABEÇALHO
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

                            {usuario?.username && (
                                <p className="perfil-username">

                                    <i className="fa-solid fa-at"></i>

                                    {usuario.username}

                                </p>
                            )}

                            {usuario?.turma && (
                                <p className="perfil-turma">

                                    <i className="fa-solid fa-graduation-cap"></i>

                                    {usuario.turma}

                                </p>
                            )}

                            {usuario?.titulo && (
                                <p className="perfil-titulo">

                                    <i className="fa-solid fa-medal"></i>

                                    {usuario.titulo}

                                </p>
                            )}

                        </div>


                        {/* =========================
                            ESTATÍSTICAS
                        ========================= */}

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
                                Itens publicados por{" "}
                                {obterNomeUsuario()}.
                            </p>

                        </div>

                    </header>


                    {/* =========================
                        SEM PUBLICAÇÕES
                    ========================= */}

                    {itens.length === 0 ? (

                        <div className="perfil-empty">

                            <div className="perfil-empty-icon">

                                <i className="fa-solid fa-box-open"></i>

                            </div>

                            <h2>
                                Nenhuma publicação
                            </h2>

                            <p>
                                Este usuário ainda não
                                publicou nenhum item.
                            </p>

                        </div>

                    ) : (

                        <div className="perfil-posts">

                            {itens.map((item) => {

                                const foto =
                                    obterFotoItem(item);

                                const perdido =
                                    item.tipo === "perdido";

                                return (

                                    <article
                                        className="perfil-post"
                                        key={`${item.tipo}-${item.id ?? item._id}`}
                                        onClick={() =>
                                            navigate(
                                                `/item/${item.tipo}/${item.id ?? item._id}`
                                            )
                                        }
                                        role="button"
                                        tabIndex={0}
                                        onKeyDown={(e) => {

                                            if (
                                                e.key === "Enter" ||
                                                e.key === " "
                                            ) {
                                                navigate(
                                                    `/item/${item.tipo}/${item.id ?? item._id}`
                                                );
                                            }

                                        }}
                                    >

                                        {/* =========================
                                            IMAGEM
                                        ========================= */}

                                        <div
                                            className={
                                                `perfil-post-image ${perdido
                                                    ? "perfil-lost-image"
                                                    : "perfil-found-image"
                                                }`
                                            }
                                        >

                                            {foto ? (

                                                <img
                                                    src={foto}
                                                    alt={
                                                        item.titulo ||
                                                        "Item publicado"
                                                    }
                                                    loading="lazy"
                                                />

                                            ) : (

                                                <div className="perfil-image-placeholder">

                                                    <i
                                                        className={
                                                            perdido
                                                                ? "fa-solid fa-magnifying-glass"
                                                                : "fa-solid fa-hand-holding-heart"
                                                        }
                                                    />

                                                </div>

                                            )}

                                            <span
                                                className={
                                                    `perfil-status ${perdido
                                                        ? "perfil-lost-status"
                                                        : "perfil-found-status"
                                                    }`
                                                }
                                            >

                                                <i
                                                    className={
                                                        perdido
                                                            ? "fa-solid fa-circle-exclamation"
                                                            : "fa-solid fa-circle-check"
                                                    }
                                                />

                                                {perdido
                                                    ? "Perdido"
                                                    : "Encontrado"}

                                            </span>

                                        </div>


                                        {/* =========================
                                            CONTEÚDO
                                        ========================= */}

                                        <div className="perfil-post-content">

                                            <span className="perfil-category">

                                                {item.categoria ||
                                                    "Outros"}

                                            </span>

                                            <h3>

                                                {item.titulo ||
                                                    "Item sem título"}

                                            </h3>

                                            <p>

                                                {item.descricao ||
                                                    "Sem descrição."}

                                            </p>


                                            <div className="perfil-post-info">

                                                <span>

                                                    <i className="fa-solid fa-location-dot"></i>

                                                    {item.local ||
                                                        "Local não informado"}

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
