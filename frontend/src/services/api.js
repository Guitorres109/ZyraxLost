export const API_URL =
    import.meta.env.VITE_API_URL;


export async function api(
    method,
    url,
    body = null
) {

    if (!method || !url) {

        throw new Error(
            "A requisição deve conter um método e uma URL."
        );
    }


    try {

        const isFormData =
            body instanceof FormData;


        const headers = {};


        if (!isFormData) {

            headers["Content-Type"] =
                "application/json";
        }


        const options = {

            method:
                method.toUpperCase(),

            headers,

            credentials:
                "include",
        };


        if (
            body !== null &&
            body !== undefined
        ) {

            options.body =
                isFormData
                    ? body
                    : JSON.stringify(body);
        }


        const res = await fetch(
            `${API_URL}${url}`,
            options
        );


        const contentType =
            res.headers.get(
                "content-type"
            );


        let data;


        if (
            contentType?.includes(
                "application/json"
            )
        ) {

            data = await res.json();

        } else {

            data = await res.text();
        }


        if (!res.ok) {

            throw new Error(
                data?.erro ||
                data?.error ||
                `Erro HTTP: ${res.status}`
            );
        }


        return data;


    } catch (error) {

        console.error(
            "Erro na requisição:",
            error
        );


        return null;
    }
}