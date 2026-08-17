export const API_URL = import.meta.env.VITE_API_URL

export async function api(method, url, body = null) {
    if (!method || !url) {
        return "A requisição deve conter um método e uma URL."
    }

    try {
        const options = {
            method: method.toUpperCase(),
            headers: {
                "Content-Type": "application/json",
            },
        }

        // Só envia body quando realmente existir
        if (body !== null && body !== undefined) {
            options.body = JSON.stringify(body)
        }

        const res = await fetch(`${API_URL}${url}`, options)

        if (!res.ok) {
            throw new Error(`Erro HTTP: ${res.status}`)
        }

        const data = await res.json()

        return data
    } catch (error) {
        console.error("Erro na requisição:", error)

        return null
    }
}
