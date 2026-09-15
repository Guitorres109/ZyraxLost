import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { Helmet } from "react-helmet-async";

import { API_URL } from "../services/api";
import "../style/pages/Perfil.css";

function Perfil() {
    const { username } = useParams();
    const navigate = useNavigate();

    /*
     * =========================
     * USUÁRIO DO PERFIL
     * =========================
     */
    const [usuario, setUsuario] = useState(null);

    /*
     * =========================
     * USUÁRIO LOGADO
     * =========================
     */
    const [usuarioLogado, setUsuarioLogado] = useState(null);

    /*
     * =========================
     * PUBLICAÇÕES
     * =========================
     */
    const [itensPerdidos, setItensPerdidos] = useState([]);
    const [itensEncontrados, setItensEncontrados] = useState([]);

    /*
     * =========================
     * ESTADOS
     * =========================
     */
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState("");

    const [editandoPerfil, setEditandoPerfil] = useState(false);
    const [salvandoPerfil, setSalvandoPerfil] = useState(false);
    const [erroEdicao, setErroEdicao] = useState("");

    const [excluindoItemId, setExcluindoItemId] = useState(null);
    const [erroExclusao, setErroExclusao] = useState("");

    const [itensSimilares, setItensSimilares] = useState([]);
    const [carregandoSimilares, setCarregandoSimilares] = useState(false);
    const [erroSimilares, setErroSimilares] = useState("");

    /*
     * =========================
     * FUNÇÃO PARA OBTER ID
     * =========================
     */
    function obterId(objeto) {
        if (!objeto) {
            return null;
        }

        return objeto.id ?? objeto._id ?? null;
    }

    /*
     * =========================
     * VERIFICAR SE É O PRÓPRIO PERFIL
     * =========================
     */
    const podeEditarPerfil = Boolean(
        usuarioLogado &&
        usuario &&
        obterId(usuarioLogado) &&
        obterId(usuario) &&
        String(obterId(usuarioLogado)) ===
            String(obterId(usuario))
    );

    /*
     * =========================
     * VERIFICAR PELO USERNAME
     * =========================
     */
    const ehProprioPerfil = Boolean(
        usuarioLogado?.username &&
        username &&
        usuarioLogado.username.trim().toLowerCase() ===
            username.trim().toLowerCase()
    );

    /*
     * =========================
     * CARREGAR USUÁRIO LOGADO
     * =========================
     */
    useEffect(() => {
        let ativo = true;

        async function carregarUsuarioLogado() {
            try {
                const response = await fetch(
                    `${API_URL}/auth/me`,
                    {
                        method: "GET",
                        credentials: "include",
                    }
                );

                if (!response.ok) {
                    if (ativo) {
                        setUsuarioLogado(null);
                    }

                    return;
                }

                const data = await response.json();

                if (ativo) {
                    setUsuarioLogado(data);
                }
            } catch (error) {
                console.error(
                    "Erro ao carregar usuário logado:",
                    error
                );

                if (ativo) {
                    setUsuarioLogado(null);
                }
            }
        }

        carregarUsuarioLogado();

        return () => {
            ativo = false;
        };
    }, []);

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
                    throw new Error(
                        "Usuário não informado."
                    );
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
                    encontradosResponse,
                    similaresResponse,
                ] = await Promise.all([
                    fetch(
                        `${API_URL}/usuarios/social/${encodeURIComponent(
                            usernameNormalizado
                        )}`
                    ),

                    fetch(
                        `${API_URL}/itens-perdidos`
                    ),

                    fetch(
                        `${API_URL}/itens-encontrados`
                    ),

                    fetch(
                        `${API_URL}/similaridades`
                    ),
                ]);

                const usuarioData =
                    await usuarioResponse.json();

                const perdidosData =
                    await perdidosResponse.json();

                const encontradosData =
                    await encontradosResponse.json();

                const similaresData =
                    await similaresResponse.json();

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

                if (!similaresResponse.ok) {
                    throw new Error(
                        similaresData.erro ||
                            "Não foi possível carregar os itens similares."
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
                const perdidos = Array.isArray(
                    perdidosData
                )
                    ? perdidosData
                    : [];

                const encontrados = Array.isArray(
                    encontradosData
                )
                    ? encontradosData
                    : [];

                /*
                 * =========================
                 * FILTRAR PUBLICAÇÕES
                 * =========================
                 */
                const pertenceAoUsuario = (
                    item,
                    tipo
                ) => {
                    const pessoa =
                        tipo === "perdido"
                            ? item.pessoa_perdeu
                            : item.pessoa_encontrou;

                    const usernamePublicacao =
                        pessoa?.username;

                    if (
                        typeof usernamePublicacao !==
                        "string"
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
                 * Itens perdidos.
                 */
                const meusItensPerdidos =
                    perdidos.filter((item) =>
                        pertenceAoUsuario(
                            item,
                            "perdido"
                        )
                    );

                /*
                 * Itens encontrados.
                 */
                const meusItensEncontrados =
                    encontrados.filter((item) =>
                        pertenceAoUsuario(
                            item,
                            "encontrado"
                        )
                    );

                /*
                * =========================
                * FILTRAR SIMILARIDADES
                * =========================
                */

                const similares = Array.isArray(
                    similaresData
                )
                    ? similaresData
                    : [];

                const idsPerdidos = new Set(
                    meusItensPerdidos.map((item) =>
                        String(obterId(item))
                    )
                );

                const idsEncontrados = new Set(
                    meusItensEncontrados.map((item) =>
                        String(obterId(item))
                    )
                );

                const minhasSimilaridades = similares
                    .filter((similar) => {
                        const idPerdido =
                            similar?.itemPerdido
                                ? String(
                                    obterId(
                                        similar.itemPerdido
                                    )
                                )
                                : null;

                        const idEncontrado =
                            similar?.itemEncontrado
                                ? String(
                                    obterId(
                                        similar.itemEncontrado
                                    )
                                )
                                : null;

                        return (
                            idsPerdidos.has(idPerdido) ||
                            idsEncontrados.has(idEncontrado)
                        );
                    })
                    .sort(
                        (a, b) =>
                            Number(b.similaridade || 0) -
                            Number(a.similaridade || 0)
                    );

                setItensSimilares(minhasSimilaridades);

                setItensPerdidos(
                    meusItensPerdidos
                );

                setItensEncontrados(
                    meusItensEncontrados
                );

                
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
        const perdidos =
            itensPerdidos.map((item) => ({
                ...item,
                tipo: "perdido",
            }));

        const encontrados =
            itensEncontrados.map((item) => ({
                ...item,
                tipo: "encontrado",
            }));

        return [
            ...perdidos,
            ...encontrados,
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
        itensEncontrados,
    ]);

    /*
     * =========================
     * EXCLUIR ITEM
     * =========================
     */
    async function excluirItem(item) {
        if (!ehProprioPerfil) {
            return;
        }

        const itemId = obterId(item);

        if (!itemId) {
            alert(
                "Não foi possível identificar o item."
            );

            return;
        }

        const confirmado = window.confirm(
            `Tem certeza que deseja excluir "${item.titulo || "este item"}"?`
        );

        if (!confirmado) {
            return;
        }

        try {
            setExcluindoItemId(itemId);
            setErroExclusao("");

            const endpoint =
                item.tipo === "perdido"
                    ? `${API_URL}/itens-perdidos/${itemId}`
                    : `${API_URL}/itens-encontrados/${itemId}`;

            const response = await fetch(
                endpoint,
                {
                    method: "DELETE",
                    credentials: "include",
                }
            );

            let data = {};

            const contentType =
                response.headers.get(
                    "content-type"
                );

            if (
                contentType?.includes(
                    "application/json"
                )
            ) {
                data = await response.json();
            }

            if (!response.ok) {
                throw new Error(
                    data.erro ||
                        "Não foi possível excluir o item."
                );
            }

            /*
             * Remove o item da lista imediatamente.
             */
            if (item.tipo === "perdido") {
                setItensPerdidos((itens) =>
                    itens.filter(
                        (itemAtual) =>
                            String(
                                obterId(itemAtual)
                            ) !== String(itemId)
                    )
                );
            } else {
                setItensEncontrados((itens) =>
                    itens.filter(
                        (itemAtual) =>
                            String(
                                obterId(itemAtual)
                            ) !== String(itemId)
                    )
                );
            }
        } catch (error) {
            console.error(
                "Erro ao excluir item:",
                error
            );

            setErroExclusao(
                error?.message ||
                    "Não foi possível excluir o item."
            );

            alert(
                error?.message ||
                    "Não foi possível excluir o item."
            );
        } finally {
            setExcluindoItemId(null);
        }
    }

    /*
 * =========================
 * CARREGAR ITENS SIMILARES
 * =========================
 */
    async function carregarItensSimilares(
        itensPerdidosUsuario,
        itensEncontradosUsuario
    ) {
        try {
            setCarregandoSimilares(true);
            setErroSimilares("");

            const response = await fetch(
                `${API_URL}/similaridades`
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.erro ||
                        "Não foi possível carregar os itens similares."
                );
            }

            const similares = Array.isArray(data)
                ? data
                : [];

            /*
            * IDs dos itens publicados pelo usuário.
            */
            const idsPerdidos = new Set(
                itensPerdidosUsuario.map((item) =>
                    String(obterId(item))
                )
            );

            const idsEncontrados = new Set(
                itensEncontradosUsuario.map((item) =>
                    String(obterId(item))
                )
            );

            /*
            * A API retorna:
            *
            * {
            *   similaridade,
            *   itemPerdido,
            *   itemEncontrado
            * }
            *
            * Aqui descobrimos se o usuário
            * participa daquela correspondência.
            */
            const correspondencias = similares
                .filter((similar) => {
                    const idPerdido =
                        similar?.itemPerdido
                            ? String(
                                obterId(
                                    similar.itemPerdido
                                )
                            )
                            : null;

                    const idEncontrado =
                        similar?.itemEncontrado
                            ? String(
                                obterId(
                                    similar.itemEncontrado
                                )
                            )
                            : null;

                    return (
                        idsPerdidos.has(idPerdido) ||
                        idsEncontrados.has(idEncontrado)
                    );
                })
                /*
                * Maior similaridade primeiro.
                */
                .sort(
                    (a, b) =>
                        Number(
                            b.similaridade || 0
                        ) -
                        Number(
                            a.similaridade || 0
                        )
                );

            setItensSimilares(correspondencias);
        } catch (error) {
            console.error(
                "Erro ao carregar itens similares:",
                error
            );

            setErroSimilares(
                error?.message ||
                    "Não foi possível carregar os itens similares."
            );

            setItensSimilares([]);
        } finally {
            setCarregandoSimilares(false);
        }
    }


    /*
     * =========================
     * UTILITÁRIOS
     * =========================
     */
    function obterNomeUsuario() {
        return usuario?.nome || "Usuário";
    }

    function obterFotoItem(item) {
        const foto =
            item.foto ||
            item.imagem ||
            item.foto_url ||
            item.imagem_url;

        if (
            !foto ||
            typeof foto !== "string"
        ) {
            return null;
        }

        const fotoLimpa = foto.trim();

        if (!fotoLimpa) {
            return null;
        }

        if (
            fotoLimpa.startsWith("http://") ||
            fotoLimpa.startsWith("https://")
        ) {
            return fotoLimpa;
        }

        if (
            fotoLimpa.startsWith("/uploads/")
        ) {
            return `${API_URL}${fotoLimpa}`;
        }

        if (
            fotoLimpa.startsWith("uploads/")
        ) {
            return `${API_URL}/${fotoLimpa}`;
        }

        return `${API_URL}/uploads/${fotoLimpa.replace(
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

        const dataFormatada = new Date(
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
     * ABRIR EDIÇÃO
     * =========================
     */
    // function abrirEdicaoPerfil() {
    //     if (!podeEditarPerfil) {
    //         return;
    //     }

    //     setErroEdicao("");
    //     setEditandoPerfil(true);
    // }

    /*
     * =========================
     * SALVAR PERFIL
     * =========================
     */
    async function salvarPerfil(e) {
        e.preventDefault();

        if (!podeEditarPerfil) {
            return;
        }

        try {
            setSalvandoPerfil(true);
            setErroEdicao("");

            const form = new FormData(
                e.currentTarget
            );

            const nome =
                form
                    .get("nome")
                    ?.toString()
                    .trim();

            const email =
                form
                    .get("email")
                    ?.toString()
                    .trim();

            const turma =
                form
                    .get("turma")
                    ?.toString()
                    .trim();

            if (!nome) {
                setErroEdicao(
                    "Informe seu nome."
                );

                return;
            }

            if (!email) {
                setErroEdicao(
                    "Informe seu e-mail."
                );

                return;
            }

            const id = obterId(
                usuarioLogado
            );

            if (!id) {
                throw new Error(
                    "Não foi possível identificar o usuário."
                );
            }

            /*
             * Apenas campos permitidos.
             */
            const dados = {
                nome,
                email,
                turma,
            };

            const response = await fetch(
                `${API_URL}/usuarios/${id}`,
                {
                    method: "PUT",
                    credentials: "include",
                    headers: {
                        "Content-Type":
                            "application/json",
                    },
                    body: JSON.stringify(
                        dados
                    ),
                }
            );

            const data =
                await response.json();

            if (!response.ok) {
                throw new Error(
                    data.erro ||
                        "Não foi possível atualizar seus dados."
                );
            }

            /*
             * Atualiza o perfil.
             */
            setUsuario((atual) => ({
                ...atual,
                ...data,
                nome,
                email,
                turma,
            }));

            /*
             * Atualiza também o usuário logado.
             */
            setUsuarioLogado((atual) => ({
                ...atual,
                ...data,
                nome,
                email,
                turma,
            }));

            setEditandoPerfil(false);
        } catch (error) {
            console.error(
                "Erro ao atualizar perfil:",
                error
            );

            setErroEdicao(
                error?.message ||
                    "Erro ao atualizar perfil."
            );
        } finally {
            setSalvandoPerfil(false);
        }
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

                <main className="perfil-page">
                    <div className="perfil-container">
                        <div className="perfil-card perfil-skeleton-card">
                            <div className="perfil-skeleton-avatar skeleton" />

                            <div className="perfil-skeleton-info">
                                <div className="perfil-skeleton-name skeleton" />
                                <div className="perfil-skeleton-line skeleton" />
                                <div className="perfil-skeleton-line-small skeleton" />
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

                <main className="perfil-page">
                    <div className="perfil-container">
                        <div className="perfil-empty error-state">
                            <div className="perfil-empty-icon">
                                <i className="fa-solid fa-circle-exclamation" />
                            </div>

                            <h2>
                                Não foi possível carregar o perfil
                            </h2>

                            <p>{erro}</p>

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

            <main className="perfil-page">
                <div className="perfil-container">

                    {/* CABEÇALHO */}
                    <section className="perfil-card">

                        <div className="perfil-info">
                            <h1>
                                {obterNomeUsuario()}
                            </h1>

                            <div className="container-infos">

                                {usuario?.username && (
                                    <p className="perfil-username">
                                        @{usuario.username}
                                    </p>
                                )}

                                {usuario?.turma && (
                                    <p className="perfil-turma">
                                        {usuario.turma}
                                    </p>
                                )}

                                {usuario?.coins !==
                                    undefined &&
                                    usuario?.coins !==
                                        null && (
                                        <p className="coins">
                                            <i className="bi bi-coin" />
                                            {usuario.coins}
                                        </p>
                                    )}
                            </div>

                            {usuario?.titulo && (
                                <p className="user-titulo">
                                    {usuario.titulo}
                                </p>
                            )}
                        </div>

                        {/* BOTÃO EDITAR PERFIL */}
                        {ehProprioPerfil && (
                            <Link
                                to={`/${usuarioLogado.username}/me`}
                                className="perfil-edit-button"
                            >
                                <i class="bi bi-pencil-square"></i>
                                Editar perfil
                            </Link>
                        )}

                        {/* ESTATÍSTICAS */}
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
                    {ehProprioPerfil && itensSimilares.length > 0 && (
                        <section className="perfil-similares">
                            <div className="perfil-similares-header">
                                <div className="perfil-similares-icon">
                                    <i class="bi bi-stars"></i>
                                </div>

                                <div>
                                    <h2>
                                        Encontramos possíveis correspondências
                                    </h2>

                                    <p>
                                        Encontramos{" "}
                                        <strong>
                                            {itensSimilares.length}
                                        </strong>{" "}
                                        item
                                        {itensSimilares.length !== 1
                                            ? "ens"
                                            : ""}{" "}
                                        semelhante
                                        {itensSimilares.length !== 1
                                            ? "s"
                                            : ""}{" "}
                                        às suas publicações.
                                    </p>
                                </div>
                            </div>

                            <div className="perfil-similares-lista">
                                {itensSimilares.map(
                                    (similar, index) => {
                                        const perdido =
                                            similar.itemPerdido;

                                        const encontrado =
                                            similar.itemEncontrado;

                                        const idPerdido =
                                            obterId(perdido);

                                        const idEncontrado =
                                            obterId(encontrado);

                                        /*
                                        * Descobre qual dos dois itens
                                        * pertence ao usuário do perfil.
                                        */
                                        const itemDoUsuario =
                                            itensPerdidos.some(
                                                (item) =>
                                                    String(
                                                        obterId(item)
                                                    ) ===
                                                    String(
                                                        idPerdido
                                                    )
                                            )
                                                ? perdido
                                                : encontrado;

                                        const outroItem =
                                            itemDoUsuario === perdido
                                                ? encontrado
                                                : perdido;

                                        const outroTipo =
                                            itemDoUsuario === perdido
                                                ? "encontrado"
                                                : "perdido";

                                        const pessoaOutroItem =
                                            outroTipo === "encontrado"
                                                ? outroItem?.pessoa_encontrou
                                                : outroItem?.pessoa_perdeu;


                                        const similaridade =
                                            Number(
                                                similar.similaridade ||
                                                    0
                                            );

                                        return (
                                            <article
                                                className="perfil-similar-card"
                                                key={
                                                    `${idPerdido}-${idEncontrado}-${index}`
                                                }
                                            >
                                                <div className="perfil-similar-card-main">

                                                    <div className="perfil-similar-card-info">
                                                        <span className="perfil-similar-label">
                                                            Possível correspondência
                                                        </span>

                                                        <h3>
                                                            {outroItem?.titulo ||
                                                                "Item sem título"}
                                                        </h3>

                                                        <p>
                                                            {outroItem?.descricao ||
                                                                "Sem descrição."}
                                                        </p>

                                                        <div className="perfil-similar-meta">
                                                            {outroItem?.categoria && (
                                                                <span>
                                                                    <i className="fa-solid fa-tag" />
                                                                    {
                                                                        outroItem.categoria
                                                                    }
                                                                </span>
                                                            )}

                                                            {outroItem?.local && (
                                                                <span>
                                                                    <i className="fa-solid fa-location-dot" />
                                                                    {
                                                                        outroItem.local
                                                                    }
                                                                </span>
                                                            )}
                                                        </div>
                                                        <small>
                                                            {outroTipo === "encontrado"
                                                                ? "Item encontrado por "
                                                                : "Item perdido por "}      

                                                            {pessoaOutroItem?.nome || "usuário desconhecido"}
                                                        </small>
                                                    </div>

                                                    <div className="perfil-similar-score">
                                                        <strong>
                                                            {similaridade.toFixed(
                                                                0
                                                            )}
                                                            %
                                                        </strong>

                                                        <span>
                                                            similar
                                                        </span>
                                                    </div>
                                                </div>

                                                <div className="perfil-similar-detalhes">

                                                    <div>
                                                        <span>
                                                            Título
                                                        </span>

                                                        <strong>
                                                            {Number(
                                                                similar.titulo ||
                                                                    0
                                                            ).toFixed(0)}
                                                            %
                                                        </strong>
                                                    </div>

                                                    <div>
                                                        <span>
                                                            Descrição
                                                        </span>

                                                        <strong>
                                                            {Number(
                                                                similar.descricao ||
                                                                    0
                                                            ).toFixed(0)}
                                                            %
                                                        </strong>
                                                    </div>

                                                    <div>
                                                        <span>
                                                            Local
                                                        </span>

                                                        <strong>
                                                            {Number(
                                                                similar.local ||
                                                                    0
                                                            ).toFixed(0)}
                                                            %
                                                        </strong>
                                                    </div>

                                                    <div>
                                                        <span>
                                                            Data
                                                        </span>

                                                        <strong>
                                                            {Number(
                                                                similar.data ||
                                                                    0
                                                            ).toFixed(0)}
                                                            %
                                                        </strong>
                                                    </div>



                                                </div>

                                                <button
                                                    type="button"
                                                    className="perfil-similar-button"
                                                    onClick={() => {
                                                        if (
                                                            outroItem
                                                        ) {
                                                            navigate(
                                                                `/item/${outroTipo}?q=${encodeURIComponent(
                                                                    outroItem.titulo ||
                                                                        ""
                                                                )}`
                                                            );
                                                        }
                                                    }}
                                                >
                                                    Ver possível correspondência

                                                    <i class="bi bi-arrow-right"></i>
                                                </button>
                                            </article>
                                        );
                                    }
                                )}
                            </div>
                        </section>
                    )}

                    {/* PUBLICAÇÕES */}
                    <header className="perfil-header">
                        <div>
                            <h2>
                                Publicações
                            </h2>

                            <p>
                                Itens publicados por{" "}
                                {obterNomeUsuario()}.
                            </p>
                        </div>
                    </header>

                    {/* SEM PUBLICAÇÕES */}
                    {itens.length === 0 ? (
                        <div className="perfil-empty">

                            <div className="perfil-empty-icon">
                                <i className="fa-solid fa-box-open" />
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
                                    item.tipo ===
                                    "perdido";

                                const itemId =
                                    obterId(item);

                                const excluindo =
                                    excluindoItemId !==
                                        null &&
                                    String(
                                        excluindoItemId
                                    ) ===
                                        String(itemId);

                                const abrirItem = () => {
                                    navigate(
                                        `/item/${item.tipo}?q=${item.titulo}`
                                    );
                                };

                                return (
                                    <article
                                        className="perfil-post"
                                        key={`${item.tipo}-${itemId}`}
                                        onClick={
                                            abrirItem
                                        }
                                        role="button"
                                        tabIndex={0}
                                        onKeyDown={(e) => {
                                            if (
                                                e.key ===
                                                    "Enter" ||
                                                e.key ===
                                                    " "
                                            ) {
                                                e.preventDefault();
                                                abrirItem();
                                            }
                                        }}
                                    >

                                        {/* IMAGEM */}
                                        <div
                                            className={`perfil-post-image ${
                                                perdido
                                                    ? "perfil-lost-image"
                                                    : "perfil-found-image"
                                            }`}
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
                                                className={`perfil-status ${
                                                    perdido
                                                        ? "perfil-lost-status"
                                                        : "perfil-found-status"
                                                }`}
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

                                        {/* CONTEÚDO */}
                                        <div className="perfil-post-content">

                                            <div className="perfil-post-top">

                                                <span className="perfil-category">
                                                    {item.categoria ||
                                                        "Outros"}
                                                </span>

                                                {/* EXCLUIR ITEM */}
                                                {ehProprioPerfil && (
                                                    <button
                                                        type="button"
                                                        className="perfil-delete-button"
                                                        title="Excluir publicação"
                                                        disabled={
                                                            excluindo
                                                        }
                                                        onClick={(e) => {
                                                            e.preventDefault();
                                                            e.stopPropagation();

                                                            excluirItem(
                                                                item
                                                            );
                                                        }}
                                                        onKeyDown={(e) => {
                                                            e.stopPropagation();
                                                        }}
                                                    >
                                                        <i class="bi bi-trash3-fill"></i>
                                                    </button>
                                                )}

                                            </div>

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
                                                    <i className="fa-solid fa-location-dot" />

                                                    {item.local ||
                                                        "Local não informado"}
                                                </span>

                                                <span>
                                                    <i className="fa-regular fa-calendar" />

                                                    {obterData(
                                                        item
                                                    )}
                                                </span>

                                            </div>
                                        </div>

                                    </article>
                                );
                            })}

                        </div>
                    )}

                    {erroExclusao && (
                        <div className="perfil-modal-error">
                            <i className="fa-solid fa-circle-exclamation" />

                            <span>
                                {erroExclusao}
                            </span>
                        </div>
                    )}
                </div>
            </main>
        </>
    );
}

export default Perfil;