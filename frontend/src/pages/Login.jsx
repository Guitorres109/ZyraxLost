import { useState } from "react"
import { useNavigate } from "react-router-dom"
import "../style/pages/Login.css"
import { api } from "../services/api"

function Login() {
    const navigate = useNavigate()

    const [email, setEmail] = useState("")
    const [senha, setSenha] = useState("")
    const [mostrarSenha, setMostrarSenha] = useState(false)
    const [erro, setErro] = useState("")
    const [carregando, setCarregando] = useState(false)

    async function fazerLogin(e) {
        e.preventDefault()

        setErro("")

        if (!email.trim() || !senha) {
            setErro("Preencha o e-mail e a senha.")
            return
        }

        try {
            setCarregando(true)

            const response = await api("POST","/auth/login", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                credentials: "include",
                body: JSON.stringify({
                    email: email.trim(),
                    senha
                })
            })

            const data = await response.json()

            if (!response.ok) {
                throw new Error(data.erro || "Não foi possível fazer login.")
            }

            // Salva o token de acesso
            localStorage.setItem("pz_token", data.token)

            // Salva os dados do usuário
            localStorage.setItem(
                "pz_usuario",
                JSON.stringify(data.usuario)
            )

            // Redireciona para a página principal
            navigate("/")

        } catch (error) {
            setErro(error.message || "Erro ao efetuar o login.")
        } finally {
            setCarregando(false)
        }
    }

    return (
        <main className="login-page">
            <div className="login-background login-background-one"></div>
            <div className="login-background login-background-two"></div>

            <section className="login-container">

                <div className="login-brand">
                    <div className="login-logo">
                        <i className="fa-solid fa-layer-group"></i>
                    </div>

                    <div>
                        <span className="login-eyebrow">
                            SISTEMA
                        </span>

                        <h1>Bem-vindo</h1>
                    </div>
                </div>

                <p className="login-description">
                    Entre na sua conta para continuar utilizando a plataforma.
                </p>

                <form className="login-form" onSubmit={fazerLogin}>

                    <div className="login-field">
                        <label htmlFor="email">
                            E-mail
                        </label>

                        <div className="login-input">
                            <i className="fa-solid fa-envelope"></i>

                            <input
                                id="email"
                                type="email"
                                placeholder="seu@email.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                autoComplete="email"
                                disabled={carregando}
                            />
                        </div>
                    </div>

                    <div className="login-field">
                        <label htmlFor="senha">
                            Senha
                        </label>

                        <div className="login-input">
                            <i className="fa-solid fa-lock"></i>

                            <input
                                id="senha"
                                type={mostrarSenha ? "text" : "password"}
                                placeholder="Digite sua senha"
                                value={senha}
                                onChange={(e) => setSenha(e.target.value)}
                                autoComplete="current-password"
                                disabled={carregando}
                            />

                            <button
                                type="button"
                                className="login-password-toggle"
                                onClick={() =>
                                    setMostrarSenha(!mostrarSenha)
                                }
                                aria-label={
                                    mostrarSenha
                                        ? "Ocultar senha"
                                        : "Mostrar senha"
                                }
                                disabled={carregando}
                            >
                                <i
                                    className={
                                        mostrarSenha
                                            ? "fa-solid fa-eye-slash"
                                            : "fa-solid fa-eye"
                                    }
                                ></i>
                            </button>
                        </div>
                    </div>

                    {erro && (
                        <div className="login-error">
                            <i className="fa-solid fa-circle-exclamation"></i>

                            <span>{erro}</span>
                        </div>
                    )}

                    <button
                        type="submit"
                        className="login-button"
                        disabled={carregando}
                    >
                        {carregando ? (
                            <>
                                <i className="fa-solid fa-spinner fa-spin"></i>
                                Entrando...
                            </>
                        ) : (
                            <>
                                Entrar
                                <i className="fa-solid fa-arrow-right"></i>
                            </>
                        )}
                    </button>

                </form>

                <div className="login-footer">
                    <i className="fa-solid fa-shield-halved"></i>

                    <span>
                        Seus dados são protegidos com segurança.
                    </span>
                </div>

            </section>
        </main>
    )
}

export default Login
