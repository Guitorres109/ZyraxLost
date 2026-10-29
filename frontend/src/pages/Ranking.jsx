import { useEffect, useState } from "react";
import { api } from "../services/api";
import "../style/pages/Ranking.css";
import { Link } from "react-router-dom";
import { Helmet } from "react-helmet-async";

export default function Ranking() {
    const [usuarios, setUsuarios] = useState([]);
    const [usuarioLogado, setUsuarioLogado] = useState(null)
    const [carregando, setCarregando] = useState(true);
    const [erro, setErro] = useState("");

    useEffect(() => {
        async function carregarRanking() {
            try {
                setCarregando(true);
                setErro("");

                const resposta = await api(
                    "GET",
                    "/usuarios/social/coins/ranking"
                );

                const lista = Array.isArray(resposta)
                    ? resposta
                    : resposta?.usuarios ??
                      resposta?.data ??
                      [];

                const rankingOrdenado = [...lista].sort(
                    (a, b) =>
                        (Number(b.coins) || 0) -
                        (Number(a.coins) || 0)
                );

                setUsuarios(rankingOrdenado);
            } catch (error) {
                console.error("Erro ao carregar ranking:", error);
                setErro("Não foi possível carregar o ranking.");
            } finally {
                setCarregando(false);
            }
        }

        async function carregarUsuarioLogado() {
            try {
                const data = await api("GET", "/auth/me");
                setUsuarioLogado(data);
            } catch (error) {
                console.error("Não há nenhum usuário logado");
                setUsuarioLogado(null);
            }
        }

        carregarRanking();
        carregarUsuarioLogado()
    }, []);

    function formatarCoins(coins) {
        return (Number(coins) || 0).toLocaleString("pt-BR");
    }

    function obterNome(usuario) {
        return (
            usuario.nome ||
            usuario.username ||
            usuario.usuario ||
            "Usuário"
        );
    }

    function obterInicial(usuario) {
        return obterNome(usuario).charAt(0).toUpperCase();
    }

    const medalhas = ["🥇", "🥈", "🥉"];
    
    function primeiraLetra(usuario) {
        return usuario.nome ? usuario.nome.charAt(0).toUpperCase() : "?";
    }

    return (
        <main className="ranking-page">
            {/* HEADER */}
            <Helmet>
                <title>
                    Zyrax Lost | Ranking
                </title>
            </Helmet>
            <header className="ranking-header">
                <div className="ranking-header-content">
                    <h1><span><i class="stat-icon-coin bi bi-coin"></i></span> Ranking de Coins</h1>

                    <p>
                        Descubra quem está no topo da comunidade!
                        Confira os usuários que acumularam mais coins
                        e conquiste seu lugar no ranking.
                    </p>

                    <div className="ranking-header-stats">
                        <div className="ranking-stat">
                            <span className="ranking-stat-icon">
                                <i class="stat-icon-people bi bi-people-fill"></i>
                            </span>

                            <div>
                                <strong>{usuarios.length}</strong>
                                <span>Usuários</span>
                            </div>
                        </div>

                        <div className="ranking-stat">
                            <span className="ranking-stat-icon">
                                <span><i class="stat-icon-coin bi bi-coin"></i></span>
                            </span>

                            <div>
                                <strong>
                                    {formatarCoins(
                                        usuarios.reduce(
                                            (total, usuario) =>
                                                total +
                                                (Number(usuario.coins) || 0),
                                            0
                                        )
                                    )}
                                </strong>
                                <span>Coins acumulados</span>
                            </div>
                        </div>
                    </div>
                </div>
            </header>

            {/* CONTEÚDO */}
            <section className="ranking-content">
                <div className="ranking-title">
                    <div>
                        <h2>Classificação geral</h2>
                        <p>
                            Os usuários são ordenados pela quantidade
                            de coins acumulados.
                        </p>
                    </div>
                </div>

                {carregando ? (
                    <div className="ranking-feedback">
                        <div className="ranking-spinner" />
                        <p>Carregando ranking...</p>
                    </div>
                ) : erro ? (
                    <div className="ranking-feedback ranking-error">
                        <span>⚠️</span>
                        <p>{erro}</p>

                        <button
                            type="button"
                            onClick={() => window.location.reload()}
                        >
                            Tentar novamente
                        </button>
                    </div>
                ) : usuarios.length === 0 ? (
                    <div className="ranking-feedback">
                        <span>🪙</span>
                        <h3>Nenhum usuário encontrado</h3>
                        <p>
                            Ainda não há usuários para exibir no ranking.
                        </p>
                    </div>
                ) : (
                    <>
                        {/* PÓDIO */}
                        <div className="ranking-podium">
                            {usuarios.slice(0, 3).map((usuario, index) => (
                                <article
                                    className={`ranking-podium-card ranking-podium-${index + 1}`}
                                    key={usuario.id ?? usuario.username ?? index}
                                >
                                    <span className="ranking-podium-medal">
                                        {medalhas[index]}
                                    </span>

                                    <div className="ranking-avatar">
                                        {primeiraLetra(usuario)}
                                    </div>

                                    <span className="ranking-position">
                                        {index + 1}º lugar
                                    </span>

                                    <h3 title={obterNome(usuario)}>
                                        {obterNome(usuario)}
                                        <br />{usuarioLogado && usuario.id === usuarioLogado.id && " (Você)"}
                                    </h3>

                                    <div className="ranking-coins">
                                        <span><i class="bi bi-coin"></i></span>
                                        <strong>
                                            {formatarCoins(usuario.coins)}
                                        </strong>
                                        <span>coins</span>
                                    </div>
                                </article>
                            ))}
                        </div>

                        {/* LISTA COMPLETA */}
                        <div className="ranking-list-card">
                            <div className="ranking-list-header">
                                <h3>Todos os usuários</h3>

                                <span>
                                    {usuarios.length}{" "}
                                    {usuarios.length === 1
                                        ? "usuário"
                                        : "usuários"}
                                </span>
                            </div>

                            <div className="ranking-list">
                                {usuarios.map((usuario, index) => (
                                    <Link to={`/${usuario.username}`}
                                        className={`Link ranking-user ${index < 3 ? "ranking-user-top" : ""}`}
                                        key={usuario.id ?? usuario.username ?? index}
                                    >
                                        <div className="ranking-user-position">
                                            {index < 3 ? (
                                                <span>{medalhas[index]}</span>
                                            ) : (
                                                <span>{index + 1}</span>
                                            )}
                                        </div>

                                        <div className="ranking-user-avatar">
                                            {primeiraLetra(usuario)}
                                        </div>

                                        <div className="ranking-user-info">
                                            <div className="ranking-user-nome">
                                                <strong title={obterNome(usuario)}>
                                                    {obterNome(usuario)}

                                                    {usuarioLogado &&
                                                        usuario.id === usuarioLogado.id &&
                                                        " (Você)"}
                                                </strong>

                                                <span>
                                                    @{usuario.username}
                                                </span>
                                            </div>

                                            <div className="ranking-user-info-social">
                                                <span className="user-titulo">
                                                    {usuario.titulo}
                                                </span>
                                                <span className="user-turma">{usuario.turma.nome}</span>      
                                            </div>

                                        </div>

                                        <div className="ranking-user-coins">
                                            <span><i class="bi bi-coin"></i></span>
                                            <strong>
                                                {formatarCoins(usuario.coins)}
                                            </strong>
                                        </div>
                                    </Link>
                                ))}
                            </div>

                            {/* <footer className="ranking-footer">
                                <span className="ranking-footer-icon">
                                    💡
                                </span>

                                <div>
                                    <strong>Continue acumulando coins!</strong>
                                    <p>
                                        Participe da comunidade e conquiste
                                        posições melhores no ranking.
                                    </p>
                                </div>
                            </footer> */}
                        </div>
                    </>
                )}
            </section>
        </main>
    );
}