import getToken from "./authService";
import {api} from "./api";

export async function getUsuarios() {
  const res = await api("GET", "/usuarios",)
  return res;
}

export async function getUsuarioById(id) {
  const res = await api("GET", `/usuarios/${id}`);
  return res;
}

export async function createUsuario(data) {
  if(!data.perfil){
    data.perfil = "Usuario"
  }
  const res = await api("POST", "/usuarios", data)

  return res;
}

export async function updateUsuario(id, data) {
  const res = api("PUT", `/usuarios/${id}`, data)

  return await res;
}

export async function deleteUsuario(id) {
  const res = api("DELETE", `/usuarios/${id}`)

  return res;
}