import { useEffect, useState } from "react";
import { Link, useNavigate, useLocation, matchPath } from "react-router-dom";

import obterInfos from "../../services/obterInfos.js";
import { api } from "../../services/api.js";

import "../../style/components/Navbar.css";

function Navbar() {
    const navigate = useNavigate();

    const [usuario, setUsuario] = useState(null);
    const [infos, setInfos] = useState(null);

    // Importante:
    // null = ainda verificando
    // true = carregou e existe usuário
    // false = carregou e não existe usuário
    const [carregandoUsuario, setCarregandoUsuario] =
        useState(true);

    useEffect(() => {
        let ativo = true;

        async function carregarUsuario() {
            try {
                const usuarioObj = await api(
                    "GET",
                    "/auth/me"
                );

                if (!ativo) {
                    return;
                }

                if (usuarioObj) {
                    setUsuario(usuarioObj);
                } else {
                    setUsuario(null);
                    setInfos(null);
                }
            } catch (error) {
                console.error(
                    "Erro ao carregar usuário:",
                    error
                );

                if (ativo) {
                    setUsuario(null);
                    setInfos(null);
                }
            } finally {
                if (ativo) {
                    setCarregandoUsuario(false);
                }
            }
        }

        carregarUsuario();

        window.addEventListener(
            "storage",
            carregarUsuario
        );

        return () => {
            ativo = false;

            window.removeEventListener(
                "storage",
                carregarUsuario
            );
        };
    }, []);

    const location = useLocation();

    const routes = [
        {
            path: "/",
            Link: "reload",
        },
    ];

    const route = routes.find((r) =>
        matchPath(
            {
                path: r.path,
                end: true,
            },
            location.pathname
        )
    );

    // Verificação segura
    const isReload = route?.Link === "reload";

    /*
     * ==================================================
     * ATUALIZAR INFORMAÇÕES DO USUÁRIO
     * ==================================================
     */

    useEffect(() => {
        let ativo = true;

        async function atualizarInfos() {
            if (!usuario?.id) {
                setInfos(null);
                return;
            }

            try {
                const resultado =
                    await obterInfos(usuario.id);

                if (ativo) {
                    setInfos(resultado);
                }
            } catch (error) {
                console.error(
                    "Erro ao atualizar informações:",
                    error
                );

                if (ativo) {
                    setInfos(null);
                }
            }
        }

        atualizarInfos();

        return () => {
            ativo = false;
        };
    }, [usuario]);

    /*
     * ==================================================
     * LOGOUT
     * ==================================================
     */

    async function fazerLogout() {
        try {
            await api(
                "POST",
                "/auth/logout"
            );
        } catch (error) {
            console.error(
                "Erro ao fazer logout:",
                error
            );
        } finally {
            localStorage.removeItem("logado");

            setUsuario(null);
            setInfos(null);

            navigate("/login");
        }
    }

    /*
     * ==================================================
     * INICIAIS
     * ==================================================
     */

    function obterIniciais(nome = "") {
        return nome
            .trim()
            .split(" ")
            .filter(Boolean)
            .slice(0, 2)
            .map(
                (parte) =>
                    parte[0]
            )
            .join("")
            .toUpperCase();
    }

    /*
     * ==================================================
     * RENDER
     * ==================================================
     */

    return (
        <nav className="navbar position-fixed top-0 start-0 w-100 z-3">
            <div className="container-fluid">

                {/* LOGO */}

                {isReload ? (
                    <button
                        type="button"
                        className="navbar-brand"
                        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
                    >
                        <img
                            src="/Zyrax-Lost-Logo-icon.svg"
                            alt="Zyrax Lost Logo"
                            title="Zyrax Lost"
                            width="30"
                            height="24"
                        />
                    </button>
                ) : (
                    <Link to="/" className="navbar-brand">
                        <img
                            src="/Zyrax-Lost-Logo-icon.svg"
                            alt="Zyrax Lost Logo"
                            title="Zyrax Lost"
                            width="30"
                            height="24"
                        />
                    </Link>
                )}


                {/* USUÁRIO */}

                <div className="navbar-user">

                    {/* =================================
                        CARREGANDO
                    ================================= */}

                    {carregandoUsuario ? (

                        <div
                            className="navbar-auth-skeleton"
                            aria-label="Carregando usuário"
                        >

                            <div className="navbar-skeleton-avatar" />

                            <div className="navbar-skeleton-text">

                                <div className="navbar-skeleton-name" />

                                <div className="navbar-skeleton-subtitle" />

                            </div>

                        </div>

                    ) : usuario ? (

                        /* =================================
                           USUÁRIO LOGADO
                        ================================= */

                        <>
                            <Link
                                to={`/${usuario.username}`}
                                className="navbar-user-info Link"
                            >

                                <div className="navbar-avatar">

                                    {usuario.foto &&
                                    usuario.foto !==
                                        "default.png" ? (

                                        <img
                                            src={`/api/uploads/usuarios/${usuario.foto}`}
                                            alt={`Foto de ${usuario.nome}`}
                                        />

                                    ) : (

                                        <span>
                                            {obterIniciais(
                                                usuario.nome
                                            )}
                                        </span>

                                    )}

                                </div>

                                <div className="navbar-user-text">

                                    <strong>
                                        {usuario.nome}
                                    </strong>

                                    <span className="user-titulo">
                                        {infos?.titulo ||
                                            "Usuário"}
                                    </span>

                                </div>

                            </Link>


                            <Link to={"/ranking"} className="Link user-coins">

                                <i className="bi bi-coin"></i>

                                <span>
                                    {infos?.coins ?? 0}
                                </span>

                            </Link>


                            <button
                                type="button"
                                className="navbar-logout"
                                onClick={fazerLogout}
                                aria-label="Sair"
                                title="Sair"
                            >
                                <i className="bi bi-box-arrow-right"></i>
                            </button>
                        </>

                    ) : (

                        /* =================================
                           NÃO LOGADO
                        ================================= */

                        <>
                            <div className="navbar-buttons">
                                <Link
                                    to="/login"
                                    className="navbar-login Link"
                                >
                                    Entrar
                                </Link>

                                <Link
                                    to="/cadastro"
                                    className="navbar-register Link"
                                >
                                    <i className="bi bi-plus-circle"></i>

                                    Criar conta
                                </Link>
                            </div>
                        </>

                    )}

                </div>

            </div>
        </nav>
    );
}

export default Navbar;
