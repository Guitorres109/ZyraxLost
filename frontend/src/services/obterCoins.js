export default async function obterCoins(userId) {
    const response = await fetch(`/api/usuarios/coins/${userId}`);

    if (!response.ok) {
        throw new Error(`Erro ao obter coins: ${response.status}`);
    }

    const data = await response.json();

    console.log(data);

    return data.coins;
}