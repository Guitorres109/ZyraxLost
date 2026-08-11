export const API_URL = import.meta.env.VITE_API_URL

export async function api(method, url, body) {
    if (!method || !body) return "A requisição deve conter um método e um corpo.";
    try {
        const res = await fetch(`${API_URL}${url}`, {
            method: `${method}`,
            body: JSON.stringify(body),
        });

        if (!res.ok) {
            return "Erro na requisição.";
        }

        const data = await res.json();

        return data;
    } catch (error) {
        console.error("Erro na requisição:", error);
        return "Erro ao conectar com o servidor.";
    }
}
