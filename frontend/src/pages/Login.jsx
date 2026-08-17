import { useState } from "react"
import { useNavigate } from "react-router-dom"
import { api } from "../services/api"
import "../style/pages/Login.css"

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

            const data = await api(
                "POST",
                "/auth/login",
                {
                    email: email.trim(),
                    senha,
                }
            )

            if (!data) {
                throw new Error(
                    "Não foi possível fazer login."
                )
            }

            if (data.usuario) {
                localStorage.setItem(
                    "pz_usuario",
                    JSON.stringify(data.usuario)
                )
            }

            // ==========================================
            // REDIRECIONAR
            // ==========================================

            navigate("/")

        } catch (error) {
            console.error(
                "Erro ao fazer login:",
                error
            )

            setErro(
                error?.message ||
                "Erro ao efetuar o login."
            )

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
                    <div>
                        <img
                            src="/Zyrax-Lost-Logo-2.png"
                            alt="Zyrax Lost"
                        />
                    </div>
                </div>

                <p className="login-description">
                    Entre na sua conta para continuar utilizando a plataforma.
                </p>

                <form
                    className="login-form"
                    onSubmit={fazerLogin}
                >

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
                                onChange={(e) =>
                                    setEmail(e.target.value)
                                }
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
                                type={
                                    mostrarSenha
                                        ? "text"
                                        : "password"
                                }
                                placeholder="Digite sua senha"
                                value={senha}
                                onChange={(e) =>
                                    setSenha(e.target.value)
                                }
                                autoComplete="current-password"
                                disabled={carregando}
                            />

                            <button
                                type="button"
                                className="login-password-toggle"
                                onClick={() =>
                                    setMostrarSenha(
                                        !mostrarSenha
                                    )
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

                            <span>
                                {erro}
                            </span>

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