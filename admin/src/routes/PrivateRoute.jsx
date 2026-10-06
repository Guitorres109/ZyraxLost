import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";

function PrivateRoute({ children }) {
  const [status, setStatus] = useState("carregando"); // "carregando" | "autenticado" | "naoAutenticado"

  useEffect(() => {
    let ativo = true;

    async function verificarSessao() {
      try {
        const resposta = await fetch(
          `${import.meta.env.VITE_API_URL}/auth/verify/adm`,
          {
            method: "GET",
            credentials: "include", // essencial: envia o cookie httpOnly
          }
        );

        if (!ativo) return;

        if (resposta.ok) {
          const dados = await resposta.json();
          setStatus(dados.autenticado ? "autenticado" : "naoAutenticado");
        } else {
          setStatus("naoAutenticado");
        }
      } catch (erro) {
        if (ativo) setStatus("naoAutenticado");
      }
    }

    verificarSessao();

    return () => {
      ativo = false;
    };
  }, []);

  if (status === "carregando") {
    return <div>Carregando...</div>; // pode trocar por um spinner
  }

  if (status === "naoAutenticado") {
    return <Navigate to="/login" replace />;
  }

  return children;
}

export default PrivateRoute;