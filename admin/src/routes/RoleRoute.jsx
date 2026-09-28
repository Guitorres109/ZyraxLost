import { Navigate } from "react-router-dom";
import { useEffect, useState } from "react";
import { getPerfil } from "../services/authService";

export default function RoleRoute({ roles, children }) {
    const [perfil, setPerfil] = useState(null);
    const [carregando, setCarregando] = useState(true);

    useEffect(() => {
        async function carregarPerfil() {
            try {
                const perfilUsuario = await getPerfil();
                setPerfil(perfilUsuario);
            } catch (error) {
                console.error("Erro ao carregar perfil:", error);
                setPerfil(null);
            } finally {
                setCarregando(false);
            }
        }

        carregarPerfil();
    }, []);

    // Ainda verificando a sessão
    if (carregando) {
        return null;
    }

    // Não autenticado ou perfil não permitido
    if (!perfil || !roles.includes(perfil)) {
        return <Navigate to="/" replace />;
    }

    return children;
}