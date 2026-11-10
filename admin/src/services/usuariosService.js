import { api } from "./api";

export async function getUsuarios() {
  const res = await api("GET", "/usuarios");
  return res;
}

export async function getTurmas() {
  const res = await api("GET", "/turmas");
  return res;
}

export async function getUsuarioById(id) {
  const res = await api("GET", `/usuarios/${id}`);
  return res;
}

export async function createUsuario(data) {
  if (!data.perfil) {
    data.perfil = "Usuario";
  }

  const res = await api("POST", "/usuarios", data);

  return res;
}

export async function updateUsuario(id, data) {
  const res = await api("PUT", `/usuarios/${id}`, data);

  return await res;
}

// NOVA FUNÇÃO
export async function updateUsuarioTurma(id, turma_id) {
  const res = await api(
    "PATCH",
    `/usuarios/${id}/turma`,
    { turma_id }
  );

  return res;
}

export async function updateUsuarioPerfil(id, dados) {
  const response = await api("PATCH",
    `/usuarios/${id}/perfil/autorization`,
    dados
  );

  return response;
}

export async function deleteUsuario(id) {
  const res = await api("DELETE", `/usuarios/${id}`);

  return res;
}