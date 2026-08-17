import { useEffect, useState } from "react"
import { Link, useNavigate } from "react-router-dom"
import obterCoins from "../services/obterCoins.js"
import "../style/components/Navbar.css"

function Navbar() {
    const navigate = useNavigate()

    const [usuario, setUsuario] = useState(null)
    const [coins, setCoins] = useState(0)

    useEffect(() => {
        function carregarUsuario() {
            const token = localStorage.getItem("pz_token")
            const usuarioSalvo = localStorage.getItem("pz_usuario")

            if (token && usuarioSalvo) {
                try {
                    const usuarioObj = JSON.parse(usuarioSalvo)

                    setUsuario(usuarioObj)
                } catch {
                    localStorage.removeItem("pz_usuario")
                    setUsuario(null)
                    setCoins(0)
                }
            } else {
                setUsuario(null)
                setCoins(0)
            }
        }

        carregarUsuario()

        window.addEventListener("storage", carregarUsuario)

        return () => {
            window.removeEventListener("storage", carregarUsuario)
        }
    }, [])

    // Atualiza as coins sempre que o usuário for carregado
    useEffect(() => {
        async function atualizarCoins() {
            if (!usuario?.id) {
                setCoins(0)
                return
            }

            try {
                const resultado = await obterCoins(usuario.id)

                // Caso a API retorne apenas o número:
                setCoins(resultado)

            } catch (error) {
                console.error("Erro ao atualizar coins:", error)
                setCoins(0)
            }
        }

        atualizarCoins()
    }, [usuario])

    function fazerLogout() {
        localStorage.removeItem("pz_token")
        localStorage.removeItem("pz_usuario")

        setUsuario(null)
        setCoins(0)

        navigate("/login")
    }

    function obterIniciais(nome = "") {
        return nome
            .trim()
            .split(" ")
            .filter(Boolean)
            .slice(0, 2)
            .map(parte => parte[0])
            .join("")
            .toUpperCase()
    }

    return (
        <nav className="navbar position-fixed top-0 start-0 w-100 z-3">
            <div className="container-fluid">

                <Link to="/" className="navbar-brand">
                    <img
                        src="/Zyrax-Lost-Logo-icon.svg"
                        alt="Zyrax Lost Logo"
                        title="Zyrax Lost"
                        width="30"
                        height="24"
                    />
                </Link>

                <div className="navbar-user">

                    {usuario ? (
                        <>
                            <div className="navbar-user-info">
                                <div className="navbar-avatar">
                                    {usuario.foto &&
                                    usuario.foto !== "default.png" ? (
                                        <img
                                            src={`/api/uploads/usuarios/${usuario.foto}`}
                                            alt={`Foto de ${usuario.nome}`}
                                        />
                                    ) : (
                                        <span>
                                            {obterIniciais(usuario.nome)}
                                        </span>
                                    )}
                                </div>

                                <div className="navbar-user-text">
                                    <strong>
                                        {usuario.nome}
                                    </strong>

                                    <span>
                                        {usuario.email}
                                    </span>
                                </div>

                            </div>

                            <div className="user-coins">
                                <i className="bi bi-coin"></i>
                                <span>{coins}</span>
                            </div>
                        </>
                    ) : (
                        <>
                            <Link
                                to="/login"
                                className="navbar-login"
                            >
                                Entrar
                            </Link>

                            <Link
                                to="/cadastro"
                                className="navbar-register"
                            >
                                <i className="bi bi-plus-circle"></i>
                                Criar conta
                            </Link>
                        </>
                    )}

                </div>

            </div>
        </nav>
    )
}

export default Navbar