export default async function obterInfos(userId) {
    const response = await fetch(`/api/usuarios/info/${userId}`);

    if (!response.ok) {
        throw new Error(`Erro ao obter coins: ${response.status}`);
    }

    const data = await response.json();

    return data.infos;
}