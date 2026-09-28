import { jwtDecode } from "jwt-decode";
import { api } from "./api";

export async function logout() {
    try {
        await api("POST", "/auth/logout");
    } catch (error) {
        console.error("Erro ao realizar logout:", error);
    } finally {
        window.location.href = "/login";
    }
}


export default function getToken() {
  if (!tokenValido()) {
    console.log("Token expirado");
    logout()
    return null
  } else{
    return localStorage.getItem("token");
  }
}

export async function getUsuario() {
    return await api("GET", "/auth/me");
}

export async function getPerfil() {
    const data = await getUsuario();

    const usuario = data?.usuario ?? data;

    return usuario?.perfil ?? "";
}

export function isAdmin() {
  return getPerfil() === "Administrador";
}

export function isSecretaria() {
  return getPerfil() === "Secretaria";
}

export const Usuario = JSON.parse(localStorage.getItem("usuario"))