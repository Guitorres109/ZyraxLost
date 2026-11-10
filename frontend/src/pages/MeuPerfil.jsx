import { useEffect, useState } from "react";
import { Helmet } from "react-helmet-async";
import { useNavigate, useParams } from "react-router-dom";

import { api, API_URL } from "../services/api";
import "../style/pages/Perfil.css";

export default function MeuPerfil() {
    const navigate = useNavigate();
    const { username } = useParams();

    const [usuario, setUsuario] = useState(null);

    const [nome, setNome] = useState("");
    const [email, setEmail] = useState("");
    const [usernameUpdate, setUsernameUpdate] = useState("");
    const [turma, setTurma] = useState("");
    const [turmas, setTurmas] = useState([]);

    const [senha, setSenha] = useState("");
    const [confirmarSenha, setConfirmarSenha] = useState("");

    const [carregando, setCarregando] = useState(true);
    const [carregandoTurmas, setCarregandoTurmas] = useState(true);
    const [salvando, setSalvando] = useState(false);

    const [erro, setErro] = useState("");
    const [sucesso, setSucesso] = useState("");

    const [mostrarSenha, setMostrarSenha] = useState(false);
    const [mostrarConfirmacao, setMostrarConfirmacao] = useState(false);

    /*
     * =========================
     * OBTER ID
     * =========================
     */

    function obterId(usuario) {
        if (!usuario) return null;

        return usuario.id ?? usuario._id ?? null;
    }

    /*
     * =========================
     * CARREGAR USUÁRIO LOGADO
     * =========================
     */

    useEffect(() => {
        let ativo = true;

        async function carregarUsuario() {
            try {
                setCarregando(true);
                setErro("");

                const user = await fetch(
                    `${API_URL}/auth/me`,
                    {
                        method: "GET",
                        credentials: "include"
                    }
                );

                const userData = await user.json();

                const response = await fetch(
                    `${API_URL}/usuarios/${userData.id}`,
                    {
                        method: "GET",
                        credentials: "include"
                    }
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(
                        data.erro ||
                        "Não foi possível identificar o usuário logado."
                    );
                }

                if (data.username != username) {
                    throw new Error(
                        data.erro ||
                        "Não foi possível identificar o usuário logado."
                    );

                }

                if (!ativo) return;

                setUsuario(data);

                setNome(data.nome || "");
                setEmail(data.email || "");
                setUsernameUpdate(data.username || "");

                // A turma deve corresponder ao ID usado nas options.
                setTurma(
                    data.turma?.id ??
                    data.turma?._id ??
                    data.turma ??
                    ""
                );
            } catch (error) {
                console.error(
                    "Erro ao carregar usuário:",
                    error
                );

                if (!ativo) return;

                setErro(
                    error?.message ||
                    "Não foi possível carregar seus dados."
                );
            } finally {
                if (ativo) {
                    setCarregando(false);
                }
            }
        }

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

        carregarUsuario();

        return () => {
            ativo = false;
        };
    }, [username]);

    /*
     * =========================
     * SALVAR ALTERAÇÕES
     * =========================
     */

    async function salvarAlteracoes(e) {
        e.preventDefault();

        setErro("");
        setSucesso("");

        const id = obterId(usuario);

        if (!id) {
            setErro(
                "Não foi possível identificar seu usuário."
            );
            return;
        }

        const nomeLimpo = nome.trim();
        const emailLimpo = email.trim();
        const usernameLimpo = usernameUpdate.trim();
        const turmaLimpa = turma;

        if (!nomeLimpo) {
            setErro("Informe seu nome.");
            return;
        }

        if (!emailLimpo) {
            setErro("Informe seu e-mail.");
            return;
        }

        if (!usernameLimpo) {
            setErro("Informe seu nome de usuario.");
            return;
        }

        /*
         * Se uma senha foi informada,
         * exige confirmação.
         */

        if (senha && senha !== confirmarSenha) {
            setErro("As senhas não coincidem.");
            return;
        }

        try {
            setSalvando(true);

            const dados = {
                nome: nomeLimpo,
                email: emailLimpo,
                username: usernameLimpo,
                turma: turmaLimpa
            };

            /*
             * Só envia senha quando o usuário
             * realmente deseja alterá-la.
             */

            if (senha.trim()) {
                dados.senha = senha;
            }

            const response = await fetch(
                `${API_URL}/usuarios/${id}`,
                {
                    method: "PUT",
                    credentials: "include",
                    headers: {
                        "Content-Type": "application/json"
                    },
                    body: JSON.stringify(dados)
                }
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.erro ||
                    "Não foi possível atualizar seus dados."
                );
            }

            /*
             * Atualiza os dados locais.
             */

            setUsuario((atual) => ({
                ...atual,
                ...data,
                nome: nomeLimpo,
                email: emailLimpo,
                username: usernameLimpo,
                turma: turmaLimpa
            }));

            /*
             * Limpa os campos de senha.
             */

            setSenha("");
            setConfirmarSenha("");

            setSucesso(
                "Seus dados foram atualizados com sucesso."
            );
            navigate(`/`)
        } catch (error) {
            console.error(
                "Erro ao atualizar perfil:",
                error
            );

            setErro(
                error?.message ||
                "Erro ao atualizar seus dados."
            );
        } finally {
            setSalvando(false);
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
                        Zyrax Lost | Meu perfil
                    </title>
                </Helmet>

                <main className="meu-perfil-page">
                    <div className="meu-perfil-container">
                        <div className="meu-perfil-loading">
                            <div className="meu-perfil-spinner">
                                <i className="fa-solid fa-spinner fa-spin"></i>
                            </div>

                            <p>
                                Carregando seu perfil...
                            </p>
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

    if (erro && !usuario) {
        return (
            <>
                <Helmet>
                    <title>
                        Zyrax Lost | Meu perfil
                    </title>
                </Helmet>

                <main className="meu-perfil-page">
                    <div className="meu-perfil-container">
                        <div className="meu-perfil-error">
                            <div className="meu-perfil-error-icon">
                                <i className="fa-solid fa-circle-exclamation"></i>
                            </div>

                            <h2>
                                Não foi possível carregar seu perfil
                            </h2>

                            <p>
                                {erro}
                            </p>

                            <button
                                type="button"
                                onClick={() => navigate(-1)}
                            >
                                <i className="fa-solid fa-arrow-left"></i>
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
                    Meu perfil | Zyrax Lost
                </title>

                <meta
                    name="description"
                    content="Edite as informações do seu perfil no Zyrax Lost."
                />
            </Helmet>

            <main className="meu-perfil-page">

                <div className="meu-perfil-container">

                    {/* =========================
                        CABEÇALHO
                    ========================= */}

                    <header className="meu-perfil-header">

                        <div>
                            <span className="meu-perfil-eyebrow">
                                Minha conta
                            </span>

                            <h1>
                                Meu perfil
                            </h1>

                            <p>
                                Gerencie suas informações pessoais
                                e os dados da sua conta.
                            </p>
                        </div>

                        <button
                            type="button"
                            className="meu-perfil-back"
                            onClick={() => navigate(-1)}
                        >
                            <i className="fa-solid fa-arrow-left"></i>

                            Voltar
                        </button>

                    </header>

                    {/* =========================
                        CARD PRINCIPAL
                    ========================= */}

                    <section className="meu-perfil-card">

                        {/* =========================
                            IDENTIDADE
                        ========================= */}

                        <div className="meu-perfil-user">

                            <div className="meu-perfil-avatar">
                                {nome.trim().charAt(0).toUpperCase() || "U"}
                            </div>

                            <div className="meu-perfil-user-info">

                                <span>
                                Seu perfil
                                </span>

                                <h2>
                                {nome.trim() || "Seu nome"}
                                </h2>

                                <p>
                                @{usernameUpdate.trim() || "seu-usuario"}
                                </p>

                            </div>

                        </div>

                        <div className="meu-perfil-divider"></div>

                        {/* =========================
                            FORMULÁRIO
                        ========================= */}

                        <form
                            className="meu-perfil-form"
                            onSubmit={salvarAlteracoes}
                        >

                            <div className="meu-perfil-section-title">

                                <div className="meu-perfil-section-icon">
                                    <i className="bi bi-person-circle"></i>
                                </div>

                                <div>
                                    <h3>
                                        Informações pessoais
                                    </h3>

                                    <p>
                                        Atualize os dados que aparecem
                                        no seu perfil.
                                    </p>
                                </div>

                            </div>

                            {/* NOME */}

                            <div className="meu-perfil-field">

                                <label htmlFor="meu-perfil-nome">
                                    Nome
                                </label>

                                <div className="meu-perfil-input-wrapper">

                                    <i className="fa-solid fa-user"></i>

                                    <input
                                        id="meu-perfil-nome"
                                        type="text"
                                        value={nome}
                                        onChange={(e) =>
                                            setNome(e.target.value)
                                        }
                                        autoComplete="name"
                                        disabled={salvando}
                                        required
                                        placeholder="Seu nome"
                                    />

                                </div>

                            </div>

                            {/* EMAIL */}

                            <div className="meu-perfil-field">

                                <label htmlFor="meu-perfil-email">
                                    E-mail
                                </label>

                                <div className="meu-perfil-input-wrapper">

                                    <i className="fa-solid fa-envelope"></i>

                                    <input
                                        id="meu-perfil-email"
                                        type="email"
                                        value={email}
                                        onChange={(e) =>
                                            setEmail(e.target.value)
                                        }
                                        autoComplete="email"
                                        disabled={salvando}
                                        required
                                        placeholder="seu@email.com"
                                    />

                                </div>

                            </div>

                            {/* TURMA */}

                            <div className="meu-perfil-field">

                                <label htmlFor="meu-perfil-turma">
                                    Turma
                                </label>

                                <div className="meu-perfil-input-wrapper">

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

                            {/* USERNAME */}

                            {/* <div className="meu-perfil-readonly">

                                <div className="meu-perfil-readonly-icon">
                                    <i class="bi bi-person-badge-fill"></i>
                                </div>

                                <div>

                                    <span>
                                        Nome de usuário
                                    </span>

                                    <strong>
                                        @{usuario?.username || "não informado"}
                                    </strong>

                                    <small>
                                        O nome de usuário não pode ser alterado.
                                    </small>

                                </div>

                            </div> */}

                            <div className="meu-perfil-field">

                                <label htmlFor="meu-perfil-username">
                                Nome de usuário
                                </label>

                                <div className="meu-perfil-input-wrapper">

                                <i className="bi bi-at"></i>

                                <input
                                id="meu-perfil-username"
                                type="text"
                                value={usernameUpdate}
                                onChange={(e) =>
                                setUsernameUpdate(e.target.value)
                                }
                                autoComplete="username"
                                disabled={salvando}
                                required
                                placeholder="Seu nome de usuário"
                                />

                                </div>

                                <small className="meu-perfil-field-hint">
                                Esse nome será utilizado no endereço do seu perfil.
                                </small>

                            </div>

                            {/* =========================
                                SENHA
                            ========================= */}

                            <div className="meu-perfil-section-title senha-section">

                                <div className="meu-perfil-section-icon">
                                   <i className="bi bi-lock-fill"></i>
                                </div>

                                <div>
                                    <h3>
                                        Alterar senha
                                    </h3>

                                    <p>
                                        Deixe os campos vazios para
                                        manter sua senha atual.
                                    </p>
                                </div>

                            </div>

                            {/* NOVA SENHA */}

                            <div className="meu-perfil-field">

                                <label htmlFor="meu-perfil-senha">
                                    Nova senha
                                </label>

                                <div className="meu-perfil-input-wrapper">

                                    <i className="fa-solid fa-lock"></i>

                                    <input
                                        id="meu-perfil-senha"
                                        type={
                                            mostrarSenha
                                                ? "text"
                                                : "password"
                                        }
                                        value={senha}
                                        onChange={(e) =>
                                            setSenha(e.target.value)
                                        }
                                        autoComplete="new-password"
                                        disabled={salvando}
                                        placeholder="Digite uma nova senha"
                                    />

                                    <button
                                        type="button"
                                        className="meu-perfil-password-button"
                                        onClick={() =>
                                            setMostrarSenha(
                                                (valor) => !valor
                                            )
                                        }
                                        tabIndex="-1"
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

                            <div className="meu-perfil-field">

                                <label htmlFor="meu-perfil-confirmar-senha">
                                    Confirmar nova senha
                                </label>

                                <div className="meu-perfil-input-wrapper">

                                    <i className="fa-solid fa-lock"></i>

                                    <input
                                        id="meu-perfil-confirmar-senha"
                                        type={
                                            mostrarConfirmacao
                                                ? "text"
                                                : "password"
                                        }
                                        value={confirmarSenha}
                                        onChange={(e) =>
                                            setConfirmarSenha(
                                                e.target.value
                                            )
                                        }
                                        autoComplete="new-password"
                                        disabled={
                                            salvando
                                        }
                                        placeholder="Repita a nova senha"
                                    />

                                    <button
                                        type="button"
                                        className="meu-perfil-password-button"
                                        onClick={() =>
                                            setMostrarConfirmacao(
                                                (valor) => !valor
                                            )
                                        }
                                        tabIndex="-1"
                                    >
                                        <i
                                            className={
                                                mostrarConfirmacao
                                                    ? "fa-solid fa-eye-slash"
                                                    : "fa-solid fa-eye"
                                            }
                                        ></i>
                                    </button>

                                </div>

                            </div>

                            {/* =========================
                                MENSAGENS
                            ========================= */}

                            {erro && (
                                <div className="meu-perfil-message error">
                                    <i className="fa-solid fa-circle-exclamation"></i>

                                    <span>
                                        {erro}
                                    </span>
                                </div>
                            )}

                            {sucesso && (
                                <div className="meu-perfil-message success">
                                    <i className="fa-solid fa-circle-check"></i>

                                    <span>
                                        {sucesso}
                                    </span>
                                </div>
                            )}

                            {/* =========================
                                AÇÕES
                            ========================= */}

                            <div className="meu-perfil-actions">

                                <button
                                    type="button"
                                    className="meu-perfil-cancel"
                                    onClick={() =>
                                        navigate(-1)
                                    }
                                    disabled={salvando}
                                >
                                    Cancelar
                                </button>

                                <button
                                    type="submit"
                                    className="meu-perfil-save"
                                    disabled={salvando}
                                >
                                    {salvando ? (
                                        <>
                                            <i className="fa-solid fa-spinner fa-spin"></i>

                                            Salvando...
                                        </>
                                    ) : (
                                        <>
                                            <i className="fa-solid fa-check"></i>

                                            Salvar alterações
                                        </>
                                    )}
                                </button>

                            </div>

                        </form>

                    </section>

                    {/* =========================
                        INFORMAÇÕES DA CONTA
                    ========================= */}

                    <section className="meu-perfil-account">

                        <div className="meu-perfil-account-icon">
                            <i className="bi bi-shield-fill-check"></i>
                        </div>

                        <div>
                            <h3>
                                Segurança da conta
                            </h3>

                            <p>
                                Suas informações são protegidas pela
                                autenticação da sua conta. Alterações
                                feitas aqui serão aplicadas ao seu
                                perfil imediatamente.
                            </p>
                        </div>

                    </section>

                </div>

            </main>
        </>
    );
}