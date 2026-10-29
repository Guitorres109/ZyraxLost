import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { API_URL, api } from "../services/api";
import "../style/pages/Cadastro.css";

function Cadastro() {
    const navigate = useNavigate();

    const [nome, setNome] = useState("");
    const [email, setEmail] = useState("");
    const [username, setUsername] = useState("");
    const [senha, setSenha] = useState("");
    const [confirmarSenha, setConfirmarSenha] = useState("");

    const [turma, setTurma] = useState("");
    const [turmas, setTurmas] = useState([]);

    const [mostrarSenha, setMostrarSenha] = useState(false);
    const [mostrarConfirmarSenha, setMostrarConfirmarSenha] = useState(false);

    const [erro, setErro] = useState("");
    const [sucesso, setSucesso] = useState("");

    const [carregando, setCarregando] = useState(false);
    const [carregandoTurmas, setCarregandoTurmas] = useState(true);

    /*
     * Busca as turmas na API
     */
    useEffect(() => {
        const buscarTurmas = async () => {
            try {
                setCarregandoTurmas(true);
                setErro("");

                const data = await api("GET", "/turmas");

                /*
                * Caso a API retorne diretamente:
                *
                * [
                *     { id: 1, nome: "1º A" },
                *     { id: 2, nome: "1º B" },
                *     { id: 3, nome: "2º A" }
                * ]
                */

                if (Array.isArray(data)) {
                    setTurmas(data);
                } else {
                    setTurmas([]);
                    setErro("A API retornou um formato inválido.");
                }

            } catch (error) {
                console.error("Erro ao buscar turmas:", error);

                setTurmas([]);

                setErro(
                    error.message ||
                    "Não foi possível carregar as turmas."
                );

            } finally {
                setCarregandoTurmas(false);
            }
        };

        buscarTurmas();
    }, []);


    /*
     * Cadastro
     */
    async function fazerCadastro(e) {
        e.preventDefault();

        setErro("");
        setSucesso("");

        const nomeLimpo = nome.trim();
        const emailLimpo = email.trim();
        const usernameLimpo = username.trim().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, "");

        if (
            !nomeLimpo ||
            !emailLimpo ||
            !usernameLimpo ||
            !senha ||
            !confirmarSenha ||
            !turma
        ) {
            setErro("Preencha todos os campos obrigatórios.");
            return;
        }

        if (senha.length < 6) {
            setErro("A senha deve possuir pelo menos 6 caracteres.");
            return;
        }

        if (senha !== confirmarSenha) {
            setErro("As senhas não coincidem.");
            return;
        }

        try {
            setCarregando(true);

            const response = await fetch(`${API_URL}/usuarios`, {
                method: "POST",

                headers: {
                    "Content-Type": "application/json"
                },

                body: JSON.stringify({
                    nome: nomeLimpo,
                    email: emailLimpo,
                    username: usernameLimpo,
                    senha,
                    turma
                })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.erro || "Não foi possível criar sua conta."
                );
            }

            setSucesso("Conta criada com sucesso!");

            setNome("");
            setEmail("");
            setUsername("");
            setSenha("");
            setConfirmarSenha("");
            setTurma("");

            setTimeout(() => {
                navigate("/login", { replace: true });
            }, 1200);

        } catch (error) {
            setErro(
                error.message || "Erro ao realizar cadastro."
            );
        } finally {
            setCarregando(false);
        }
    }

    return (
        <main className="cadastro-page">

            <div className="cadastro-background cadastro-background-one"></div>
            <div className="cadastro-background cadastro-background-two"></div>

            <section className="cadastro-container">

                <div className="cadastro-brand">
                    <div>
                        <img
                            src="/Zyrax-Lost-Logo-2.png"
                            alt="Zyrax Lost"
                        />
                    </div>
                </div>

                <p className="cadastro-description">
                    Crie sua conta para começar a utilizar a plataforma.
                </p>

                <form
                    className="cadastro-form"
                    onSubmit={fazerCadastro}
                >

                    {/* NOME */}

                    <div className="cadastro-field">

                        <label htmlFor="nome">
                            Nome
                        </label>

                        <div className="cadastro-input">

                            <i className="fa-solid fa-user"></i>

                            <input
                                id="nome"
                                type="text"
                                placeholder="Seu nome completo"
                                value={nome}
                                onChange={(e) => setNome(e.target.value)}
                                autoComplete="name"
                                disabled={carregando}
                                required
                            />

                        </div>

                    </div>

                    {/* E-MAIL */}

                    <div className="cadastro-field">

                        <label htmlFor="email">
                            E-mail
                        </label>

                        <div className="cadastro-input">

                            <i className="fa-solid fa-envelope"></i>

                            <input
                                id="email"
                                type="email"
                                placeholder="seu@email.com"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                autoComplete="email"
                                disabled={carregando}
                                required
                            />

                        </div>

                    </div>

                    {/* USERNAME */}

                    <div className="cadastro-field">

                        <label htmlFor="username">
                            Username
                        </label>

                        <div className="cadastro-input">

                            <input
                                id="username"
                                type="text"
                                placeholder="usuario123"
                                value={username}
                                onChange={(e) => setUsername(e.target.value)}
                                autoComplete="username"
                                disabled={carregando}
                                required
                            />

                        </div>

                    </div>

                    {/* TURMA */}

                    <div className="cadastro-field">

                        <label htmlFor="turma">
                            Turma
                        </label>

                        <div className="cadastro-input">

                            <i className="fa-solid fa-graduation-cap"></i>

                            <select
                                id="turma"
                                value={turma}
                                onChange={(e) => setTurma(e.target.value)}
                                disabled={carregando || carregandoTurmas}
                                required
                            >
                                <option value="">
                                    {carregandoTurmas
                                        ? "Carregando turmas..."
                                        : "Selecione sua turma"}
                                </option>

                                {turmas.map((item) => (
                                    <option key={item.id} value={item.id}>
                                        {item.nome}
                                    </option>
                                ))}
                            </select>

                        </div>

                    </div>

                    {/* SENHA */}

                    <div className="cadastro-field">

                        <label htmlFor="senha">
                            Senha
                        </label>

                        <div className="cadastro-input">

                            <i className="fa-solid fa-lock"></i>

                            <input
                                id="senha"
                                type={
                                    mostrarSenha
                                        ? "text"
                                        : "password"
                                }
                                placeholder="Crie uma senha"
                                value={senha}
                                onChange={(e) => setSenha(e.target.value)}
                                autoComplete="new-password"
                                disabled={carregando}
                                required
                            />

                            <button
                                type="button"
                                className="cadastro-password-toggle"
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

                    {/* CONFIRMAR SENHA */}

                    <div className="cadastro-field">

                        <label htmlFor="confirmarSenha">
                            Confirmar senha
                        </label>

                        <div className="cadastro-input">

                            <i className="fa-solid fa-lock"></i>

                            <input
                                id="confirmarSenha"
                                type={
                                    mostrarConfirmarSenha
                                        ? "text"
                                        : "password"
                                }
                                placeholder="Digite a senha novamente"
                                value={confirmarSenha}
                                onChange={(e) =>
                                    setConfirmarSenha(e.target.value)
                                }
                                autoComplete="new-password"
                                disabled={carregando}
                                required
                            />

                            <button
                                type="button"
                                className="cadastro-password-toggle"
                                onClick={() =>
                                    setMostrarConfirmarSenha(
                                        !mostrarConfirmarSenha
                                    )
                                }
                                aria-label={
                                    mostrarConfirmarSenha
                                        ? "Ocultar senha"
                                        : "Mostrar senha"
                                }
                                disabled={carregando}
                            >

                                <i
                                    className={
                                        mostrarConfirmarSenha
                                            ? "fa-solid fa-eye-slash"
                                            : "fa-solid fa-eye"
                                    }
                                ></i>

                            </button>

                        </div>

                    </div>

                    {/* ERRO */}

                    {erro && (
                        <div className="cadastro-error">

                            <i className="fa-solid fa-circle-exclamation"></i>

                            <span>
                                {erro}
                            </span>

                        </div>
                    )}

                    {/* SUCESSO */}

                    {sucesso && (
                        <div className="cadastro-success">

                            <i className="fa-solid fa-circle-check"></i>

                            <span>
                                {sucesso}
                            </span>

                        </div>
                    )}

                    {/* BOTÃO */}

                    <button
                        type="submit"
                        className="cadastro-button"
                        disabled={carregando || carregandoTurmas}
                    >

                        {carregando ? (
                            <>
                                <i className="fa-solid fa-spinner fa-spin"></i>
                                Criando conta...
                            </>
                        ) : (
                            <>
                                Criar conta
                                <i className="fa-solid fa-arrow-right"></i>
                            </>
                        )}

                    </button>

                </form>

                <div className="cadastro-footer">

                    <span>
                        Já possui uma conta?
                    </span>

                    <button
                        type="button"
                        onClick={() => navigate("/login")}
                        disabled={carregando}
                    >
                        Entrar
                    </button>

                </div>

                <div className="cadastro-security">

                    <i className="fa-solid fa-shield-halved"></i>

                    <span>
                        Seus dados são protegidos com segurança.
                    </span>

                </div>

            </section>

        </main>
    );
}

export default Cadastro;
