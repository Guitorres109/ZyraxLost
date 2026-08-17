export const API_URL = import.meta.env.VITE_API_URL;

export async function api(method, url, body = null) {
    if (!method || !url) {
        throw new Error("A requisição deve conter um método e uma URL.");
    }

    try {
        const options = {
            method: method.toUpperCase(),
            credentials: "include",
            headers: {},
        };

        if (body !== null && body !== undefined) {
            if (body instanceof FormData) {
                // NÃO definir Content-Type manualmente.
                // O navegador adiciona multipart/form-data + boundary.
                options.body = body;
            } else {
                options.headers["Content-Type"] = "application/json";
                options.body = JSON.stringify(body);
            }
        }

        const res = await fetch(`${API_URL}${url}`, options);

        if (!res.ok) {
            if (res.status === 401) {
                throw new Error("Não autenticado");
            }

            let mensagem = `Erro HTTP: ${res.status}`;

            try {
                const erro = await res.json();
                mensagem = erro.message || erro.erro || mensagem;
            } catch {
                // resposta não era JSON
            }

            throw new Error(mensagem);
        }

        const text = await res.text();

        return text ? JSON.parse(text) : null;

    } catch (error) {
        console.error("Erro na requisição:", error);
        throw error;
    }
}
