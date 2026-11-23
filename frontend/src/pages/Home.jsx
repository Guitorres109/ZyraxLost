import { useEffect, useMemo, useState } from "react"
import { Helmet } from 'react-helmet-async';
import { Link } from "react-router-dom"
import { api, API_URL } from "../services/api"
import "../style/pages/Home.css"
import slugify from "../utils/slugify"
const PERDIDOS_ENDPOINT = "/itens-perdidos"
const ENCONTRADOS_ENDPOINT = "/itens-encontrados"

function Home() {
    const [perdidos, setPerdidos] = useState([])
    const [encontrados, setEncontrados] = useState([])
    const [similaridades, setSimilaridades] = useState([])
    const [usuarioLogado, setUsuarioLogado] = useState(null)

    const [loading, setLoading] = useState(true)
    const [error, setError] = useState(false)

    const [search, setSearch] = useState("")
    const [categoria, setCategoria] = useState("Todos")
    const [tipo, setTipo] = useState("Todos")

    useEffect(() => {
        async function carregarPublicacoes() {
            setLoading(true)
            setError(false)

            try {
                const [perdidosData, encontradosData, similaridadesData] =
                    await Promise.all([
                        api("GET", PERDIDOS_ENDPOINT),
                        api("GET", ENCONTRADOS_ENDPOINT),
                        api("GET", "/similaridades"),
                    ])

                if (!perdidosData && !encontradosData) {
                    setError(true)
                    return
                }

                const perdidosArray = Array.isArray(perdidosData)
                    ? perdidosData
                    : []

                const encontradosArray = Array.isArray(encontradosData)
                    ? encontradosData
                    : []

                const similaridadesArray = Array.isArray(similaridadesData)
                    ? similaridadesData
                    : []

                setPerdidos(perdidosArray)
                setEncontrados(encontradosArray)
                setSimilaridades(similaridadesArray)

            } catch (err) {
                console.error(err)
                setError(true)
            } finally {
                setLoading(false)
            }
        }

        carregarPublicacoes()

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
    }, [])

    /*
     * Transforma os dois formatos da API em um formato único
     * para facilitar a renderização dos cards.
     */
    const publicacoes = useMemo(() => {
        const perdidosFormatados = perdidos.map((item) => ({
            ...item,
            tipo: "Perdido",
            pessoa: item.pessoa_perdeu,
            data: item.data_perda,
        }))

        const encontradosFormatados = encontrados.map((item) => ({
            ...item,
            tipo: "Encontrado",
            pessoa: item.pessoa_encontrou,
            data: item.data_encontro,
        }))

        const todas = [...perdidosFormatados, ...encontradosFormatados]

        return todas
            .map((item) => {
                const similaridade = similaridades.find((sim) => {
                    if (item.tipo === "Perdido") {
                        return sim.itemPerdido?.id === item.id
                    }

                    return sim.itemEncontrado?.id === item.id
                })

                if (!similaridade) {
                    return item
                }

                const isPerdido = item.tipo === "Perdido";

                const itemSimilar = isPerdido
                    ? similaridade.itemEncontrado
                    : similaridade.itemPerdido;

                return {
                    ...item,
                    similaridade: {
                        percentual: similaridade.similaridade,
                        titulo: similaridade.titulo,
                        descricao: similaridade.descricao,
                        local: similaridade.local,
                        data: similaridade.data,
                        item: itemSimilar,
                        tipo: isPerdido ? "Encontrado" : "Perdido",
                    },
                };
            })
            .sort(
                (a, b) =>
                    new Date(b.createdAt).getTime() -
                    new Date(a.createdAt).getTime()
            )
    }, [perdidos, encontrados, similaridades])

    const categorias = useMemo(() => {
        const lista = publicacoes
            .map((item) => item.categoria)
            .filter(Boolean)

        return ["Todos", ...new Set(lista)]
    }, [publicacoes])


    const publicacoesFiltradas = useMemo(() => {
        return publicacoes.filter((item) => {
            const texto = search.toLowerCase().trim()


            const correspondeBusca =
                !texto ||
                item.titulo?.toLowerCase().includes(texto) ||
                item.descricao?.toLowerCase().includes(texto) ||
                item.local?.toLowerCase().includes(texto) ||
                item.pessoa?.nome?.toLowerCase().includes(texto);


            const correspondeCategoria =
                categoria === "Todos" ||
                item.categoria?.toLowerCase() === categoria.toLowerCase()

            const correspondeTipo =
                tipo === "Todos" || item.tipo === tipo

            return (
                correspondeBusca &&
                correspondeCategoria &&
                correspondeTipo
            )
        })
    }, [publicacoes, search, categoria, tipo])

    const itensPerdidosComSimilaridade = useMemo(() => {
        if (!usuarioLogado?.username || !Array.isArray(similaridades)) {
            return []
        }

        return similaridades
            .filter((similaridade) => {
                const usernamePerdeu =
                    similaridade.itemPerdido?.pessoa_perdeu?.username

                return usernamePerdeu === usuarioLogado.username
            })
            .map((similaridade) => similaridade.itemPerdido)
    }, [similaridades, usuarioLogado])

    const quantidadeSimilaridades = itensPerdidosComSimilaridade.length

    const h = new Date().getHours();
    const s = h < 12 ? 'Bom dia' : h < 18 ? 'Boa tarde' : 'Boa noite';
    const saudacao = `${s}, ${usuarioLogado?.nome || "usuário"}.`

    return (
        <>
            <Helmet>
                <title>Zyrax Lost | Home</title>

                <meta
                    name="description"
                    content="Programa de Achados e perdidos para escolas, com o objetivo de ajudar a comunidade escolar a encontrar objetos perdidos e encontrados."
                />

                <meta
                    name="keywords"
                    content=""
                />

                <meta name="author" content="Guilherme Torres" />

                <meta property="og:title" content="Zyrax Lost | Home" />

                <meta
                    property="og:description"
                    content="Encontre objetos perdidos e compartilhe com a comunidade."
                />

                <meta property="og:type" content="website" />

                <meta property="og:image" content="/" />

                {/* <meta property="og:url" content="https://www.paroquianossasenhoradefatima.com.br" /> */}

                <meta name="robots" content="index, follow" />
            </Helmet>

            <main className="instagram-home">
                <div className="feed-container">

                    {/* Cabeçalho */}
                    <header className="feed-header">
                        <div>
                            {/* <span className="feed-eyebrow">
                                ACHADOS & PERDIDOS
                            </span>

                            <h1>Feed da escola</h1> */}
                            <img id="logo-hero" src="/Zyrax-Lost-Logo-2.png" alt="" />

                            <p>
                                {`${saudacao} Bem-vindo(a) ao Zyrax Lost! Encontre e devolva itens perdidos com facilidade.`}
                            </p>

                             {!usuarioLogado && (
                                <p>
                                    Faça Login ou cadastre-se para publicar ou retirar itens.
                                </p>
                            )}
                        </div>
                        <Link className="Link" to={"/publicar"} title="Publicar um item">
                            <button className="new-post-button">
                                <i className="bi bi-plus-lg"></i>
                                Publicar item
                            </button>
                        </Link>
                    </header>

                    {/* Barra de busca */}
                    <section className="feed-search">
                        {usuarioLogado && quantidadeSimilaridades > 0 && 
                            <Link to={`/${usuarioLogado.username}`} className="similaridades-notification Link">
                                    <div className="similaridades-notification-icon">
                                        <i className="bi bi-stars"></i>
                                    </div>

                                    <div className="similaridades-notification-content">
                                        <h2>
                                            Possíveis correspondências encontradas
                                        </h2>

                                        <p>
                                            {" "}
                                            <strong>{quantidadeSimilaridades}</strong>{" "}
                                            {quantidadeSimilaridades === 1
                                                ? "item semelhante foi encontrado"
                                                : "itens semelhantes foram encontrados"}{" "}
                                            com base em suas publicações de itens perdidos.
                                        </p>

                                        <span className="similaridades-ver-mais">Ver Mais <i className="bi bi-arrow-right"></i></span>

                                    </div>
                                </Link>
                        }
                        <div className="feed-search-input">
                            <i className="bi bi-search"></i>

                            <input
                                type="text"
                                value={search}
                                onChange={(event) =>
                                    setSearch(event.target.value)
                                }
                                placeholder="Pesquisar objeto, pessoa ou local..."
                            />

                            {search && (
                                <button
                                    className="clear-search"
                                    onClick={() => setSearch("")}
                                >
                                    <i className="bi bi-x-lg"></i>
                                </button>
                            )}
                        </div>
                    </section>

                    {/* Filtros */}
                    <section className="filters">
                        <div className="type-filters">
                            <button
                                className={
                                    tipo === "Todos"
                                        ? "filter active"
                                        : "filter"
                                }
                                onClick={() => setTipo("Todos")}
                            >
                                Todos
                            </button>

                            <button
                                className={
                                    tipo === "Perdido"
                                        ? "filter lost active"
                                        : "filter lost"
                                }
                                onClick={() => setTipo("Perdido")}
                            >
                                <i className="bi bi-search"></i>
                                Perdidos
                            </button>

                            <button
                                className={
                                    tipo === "Encontrado"
                                        ? "filter found active"
                                        : "filter found"
                                }
                                onClick={() => setTipo("Encontrado")}
                            >
                                <i className="bi bi-check-circle"></i>
                                Encontrados
                            </button>
                            <Link to={"/ranking"} className="Link filter ranking"><i class="coins bi bi-coin"></i> Ranking de Coins</Link>
                        </div>

                        <div className="category-filters">
                            {categorias.map((item) => (
                                <button
                                    key={item}
                                    className={
                                        categoria === item
                                            ? "category active"
                                            : "category"
                                    }
                                    onClick={() =>
                                        setCategoria(item)
                                    }
                                >
                                    {item}
                                </button>
                            ))}
                        </div>
                    </section>

                    {/* Feed */}
                    <section className="posts-feed">

                        {loading && (
                            <>
                                <PostSkeleton />
                                <PostSkeleton />
                            </>
                        )}

                        {!loading && error && (
                            <div className="empty-state error-state">
                                <div className="empty-icon">
                                    <i className="bi bi-cloud-slash"></i>
                                </div>

                                <h2>Erro de Conexão</h2>

                                <p>
                                    Não foi possível carregar o feed. Tente novamente mais tarde.
                                </p>

                                <button
                                    onClick={() =>
                                        window.location.reload()
                                    }
                                >
                                    Tentar novamente
                                </button>
                            </div>
                        )}

                        {!loading &&
                            !error &&
                            publicacoesFiltradas.length === 0 && (
                                <div className="empty-state">
                                    <div className="empty-icon">
                                        <i className="bi bi-search"></i>
                                    </div>

                                    <h2>Nenhum item encontrado</h2>

                                    <p>
                                        Tente pesquisar por outro termo ou
                                        remover algum filtro.
                                    </p>

                                    <button
                                        onClick={() => {
                                            setSearch("")
                                            setCategoria("Todos")
                                            setTipo("Todos")
                                        }}
                                    >
                                        Limpar filtros
                                    </button>
                                </div>
                            )}

                        {!loading &&
                            !error &&
                            publicacoesFiltradas.map((item) => (
                                <PostCard
                                    key={`${item.tipo}-${item.id}`}
                                    item={item}
                                />
                            ))}
                    </section>
                </div>
                {/* <div className="easter-egg"><img src="https://external-preview.redd.it/in-this-scene-of-the-incredibles-2004-bob-par-mr-incredible-v0-5zhfVNEywN3rxsyBZOG8CcanJBk5MzEZkuOc-jLULaE.jpg?width=640&crop=smart&auto=webp&s=49bc8a4238a4173dd8edc9a8091f9fe6d9120d53" alt="" /></div> */}
            </main>
        </>
    )
}

function PostCard({ item }) {
    const [imageError, setImageError] = useState(false)

    const isFound = item.tipo === "Encontrado"

    const fotoUrl = item.foto
        ? `${API_URL}/uploads/${item.foto}`
        : null

    const formatarData = (data) => {
        if (!data) return "Data não informada";

        const [ano, mes, dia] = data.split("-").map(Number);

        const date = new Date(ano, mes - 1, dia);

        if (Number.isNaN(date.getTime())) {
        return data;
        }

        return date.toLocaleDateString("pt-BR", {
        day: "2-digit",
        month: "long",
        year: "numeric",
        });
    };

    const primeiraLetra = item.pessoa?.nome ? item.pessoa.nome.charAt(0).toUpperCase() : "?";

    return (<>
        <article className="post-card">

            {/* Cabeçalho do post */}
            <div className="post-header">
                <Link to={`/${item.pessoa?.username}`} title={`Ir para o perfil de ${item.pessoa?.nome}`} className="user-area Link">
                    <div>
                        <div className="user-avatar">
                            {primeiraLetra}
                        </div>
                        {item.pessoa.perfil === "Administrador" && <i className="bi bi-gear-fill perfil-adm"></i> }   
                    </div>
                    <div className="post-user">
                        <strong>{item.pessoa?.nome || "Usuário"}</strong>
                        <div className="user-infos">
                            <div className="user-titulo">{item.pessoa.titulo}</div>
                            <span className="coins user-coins"><i className="bi bi-coin"></i> {item.pessoa.coins}</span>
                        </div>
                    </div>

                </Link>


                {/* <button className="post-menu">
                    <i className="bi bi-three-dots"></i>
                </button> */}
            </div>

            {/* Imagem */}
            <div
                className={
                    isFound
                        ? "post-image found-image"
                        : "post-image lost-image"
                }
            >
                {fotoUrl && !imageError ? (
                    <img
                        src={fotoUrl}
                        alt={item.titulo}
                        onError={() => setImageError(true)}
                    />
                ) : (
                    <div className="image-placeholder">
                        <i className="bi bi-image"></i>

                        <span>
                            {item.categoria || "Item"}
                        </span>
                    </div>
                )}

                <span
                    className={
                        isFound
                            ? "post-status found-status"
                            : "post-status lost-status"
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

            {/* Conteúdo */}
            <div className="post-content">

                <div className="post-category">
                    <i className="bi bi-tag-fill"></i> {item.categoria || "Outros"}
                </div>

                <h2>{item.titulo}</h2>

                <p className="post-description">
                    {item.descricao}
                </p>

                {item.similaridade && (
                    <Link className="Link" to={`/item/${item.similaridade.tipo}/${slugify(item.similaridade.item?.titulo)}`}>
                        <div className="similarity-suggestion">
                            <div className="similarity-icon">
                                <i className="bi bi-stars"></i>
                            </div>

                            <div className="similarity-content">
                                <div className="similarity-header">
                                    <strong>Possível correspondência</strong>

                                    <span>{Number(item.similaridade.percentual).toFixed(0)}%</span>
                                </div>

                                <p>
                                    Item similar encontrado
                                </p>

                                <strong className="similarity-title">
                                    {item.similaridade.item?.titulo}
                                </strong>

                                {item.similaridade.item?.local && (
                                    <span className="similarity-location">
                                        <i className="bi bi-geo-alt-fill"></i>
                                        {item.similaridade.item.local}
                                    </span>
                                )}
                            </div>
                        </div>
                    </Link>
                )}

                <div className="post-info">

                    <div className="info-item">
                        <i className="bi bi-geo-alt"></i>

                        <div>
                            <span>Local</span>
                            <strong>
                                {item.local || "Não informado"}
                            </strong>
                        </div>
                    </div>

                    <div className="info-item">
                        <i className="bi bi-calendar3"></i>

                        <div>
                            <span>
                                {isFound
                                    ? "Encontrado em"
                                    : "Perdido em"}
                            </span>

                            <strong>
                                {formatarData(item.data)}
                            </strong>
                        </div>
                    </div>
                </div>

                <Link className="Link" to={`/item/${isFound ? "encontrado" : "perdido"}/${slugify(item.titulo)}`}>
                    <button className="post-contact">
                        Ver Mais
                        <i className="bi bi-arrow-right"></i>
                    </button>
                </Link>

                <time className="post-created">
                    Publicado em {new Date(item.createdAt.replace(" ", "T")).toLocaleString("pt-BR", {
                    day: "2-digit",
                    month: "long",
                    year: "numeric",
                  })}
                </time>
            </div>
        </article>
    </>)
}

function PostSkeleton() {
    return (
        <article className="post-card skeleton-card">
            <div className="skeleton-header">
                <div className="skeleton skeleton-avatar"></div>

                <div className="skeleton-user">
                    <div className="skeleton skeleton-line"></div>
                    <div className="skeleton skeleton-small"></div>
                </div>
            </div>

            <div className="skeleton skeleton-image"></div>

            <div className="skeleton-content">
                <div className="skeleton skeleton-line"></div>
                <div className="skeleton skeleton-title"></div>
                <div className="skeleton skeleton-text"></div>
                <div className="skeleton skeleton-text short"></div>
            </div>
        </article>
    )
}

export default Home