import api from "./api";

function obterPublicacoes(){
    api()
}

export async function deletePubicacao(area, id) {
    if(area === "Perdidos") return await api("DELETE", `/itens-perdidos/${id}`);
    else if (area === "Encontrados") return await api("DELETE", `/itens-encontrados/${id}`)
}