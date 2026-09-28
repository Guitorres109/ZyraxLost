import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../../style/Pages/Dashboard.css"
import { API_URL } from "../../services/api";

function Login() {
  const navigate = useNavigate();

  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState("");
  const [mostrarSenha, setMostrarSenha] = useState(false);

  async function fazerLogin(e) {
    e.preventDefault();

    setErro("");

    // Validação dos campos
    if (!email.trim() || !senha) {
      setErro("Preencha o e-mail e a senha.");
      return;
    }

    try {
      setCarregando(true);

      const response = await fetch(`${API_URL}/auth/login`, {
        method: "POST",

        headers: {
          "Content-Type": "application/json",
        },

        // Permite receber/enviar o cookie HttpOnly da sessão
        credentials: "include",

        body: JSON.stringify({
          email: email.trim(),
          senha,
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.erro || "Não foi possível fazer login."
        );
      }

      if (data.usuario) {
        localStorage.setItem("logado", JSON.stringify(true));
      }

      setSenha("");

      navigate("/", { replace: true });

    } catch (error) {
      setErro(
        error.message || "Erro ao efetuar o login."
      );
    } finally {
      setCarregando(false);
    }
  }

  return (
    <div className="login-page">
      <form className="login-form" onSubmit={fazerLogin}>

        <div className="forms-title">
          <img src="/paróquia (1).png" alt="" />

          <div className="forms-title-content">
            <h2>Login</h2>

            <p>
              Bem vindo ao programa de administração do site da
              Paróquia Nossa Senhora de Fátima - Jd - Tranquilidade
            </p>
          </div>
        </div>

        {erro && (
          <div
            className="erro"
            id="erro"
            style={{ display: "block" }}
          >
            {erro}
          </div>
        )}

        <div className="input-card">
          <label htmlFor="email">
            E-mail
          </label>

          <input
            type="email"
            id="email"
            placeholder="Insira seu e-mail"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            disabled={carregando}
            required
          />
        </div>

        <div className="input-card">
          <label htmlFor="senha">
            Senha
          </label>

          <div className="password-input">
            <input
              type={mostrarSenha ? "text" : "password"}
              id="senha"
              placeholder="Insira sua senha"
              value={senha}
              onChange={(e) => setSenha(e.target.value)}
              autoComplete="current-password"
              disabled={carregando}
              required
            />

            <button
              type="button"
              className="toggle-password"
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
              {mostrarSenha ? (
                // Olho fechado
                <i className="bi bi-eye-slash-fill toggle-password"></i>
              ) : (
                // Olho aberto
                <i className="bi bi-eye-fill toggle-password"></i>
              )}
            </button>
          </div>
        </div>

        <button
          type="submit"
          className="entrar-btn"
          disabled={carregando}
        >
          {carregando
            ? "Entrando..."
            : "Entrar"}
        </button>

      </form>
    </div>
  );
}

export default Login;