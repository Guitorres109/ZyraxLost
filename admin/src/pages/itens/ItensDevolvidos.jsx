import "../../style/Pages/ItensDevolvidos.css";

import { useEffect, useState } from "react";

import { api, API_URL } from "../../services/api";

const API_IMAGENS = `${API_URL}/uploads`;

export default function ItensDevolvidos() {

    const [devolucoes, setDevolucoes] = useState([]);

    const [loading, setLoading] = useState(true);

    const [erro, setErro] = useState("");


    useEffect(() => {
        carregarDevolucoes();
    }, []);


    async function carregarDevolucoes() {

        try {

            setLoading(true);

            setErro("");

            const dados = await api("GET", "/itens-devolvidos");

            if (!Array.isArray(dados)) {
                throw new Error(
                    "A API não retornou uma lista de devoluções."
                );
            }

            setDevolucoes(dados);

        } catch (error) {

            console.error(
                "Erro ao carregar itens devolvidos:",
                error
            );

            setErro(
                "Não foi possível carregar o histórico de devoluções."
            );

        } finally {

            setLoading(false);

        }
    }


    function formatarData(data) {

        if (!data) {
            return "Data não informada";
        }

        const dataFormatada = new Date(data);

        if (Number.isNaN(dataFormatada.getTime())) {
            return data;
        }

        return dataFormatada.toLocaleString("pt-BR", {
            day: "2-digit",
            month: "2-digit",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit"
        });
    }


    function formatarDataSimples(data) {

        if (!data) {
            return "Não informada";
        }

        const [ano, mes, dia] = data.split("-");

        if (!ano || !mes || !dia) {
            return data;
        }

        return `${dia}/${mes}/${ano}`;
    }


    function getImagem(item) {

        if (!item?.foto) {
            return null;
        }

        return `${API_IMAGENS}/${item.foto}`;
    }


    return (
        <div className="itens-devolvidos">

            {/* ===================================================
                CABEÇALHO
            =================================================== */}

            {/* <header className="itens-devolvidos-header">

                <div>

                    <span className="itens-devolvidos-header-eyebrow">
                        Histórico do sistema
                    </span>

                    <h1>
                        Itens devolvidos
                    </h1>

                    <p>
                        Consulte o histórico de itens encontrados
                        e posteriormente devolvidos aos seus donos.
                    </p>

                </div>


                <div className="itens-devolvidos-header-count">

                    <i className="bi bi-box-seam-fill"></i>

                    <div>

                        <strong>
                            {devolucoes.length}
                        </strong>

                        <span>
                            {devolucoes.length === 1
                                ? "devolução registrada"
                                : "devoluções registradas"}
                        </span>

                    </div>

                </div>

            </header> */}


            {/* ===================================================
                LOADING
            =================================================== */}

            {loading && (

                <div className="itens-devolvidos-state">

                    <i className="bi bi-arrow-repeat"></i>

                    <h2>
                        Carregando histórico
                    </h2>

                    <p>
                        Aguarde enquanto buscamos as devoluções
                        registradas no sistema.
                    </p>

                </div>

            )}


            {/* ===================================================
                ERRO
            =================================================== */}

            {!loading && erro && (

                <div className="itens-devolvidos-state itens-devolvidos-error">

                    <i className="bi bi-exclamation-circle-fill"></i>

                    <h2>
                        Não foi possível carregar
                    </h2>

                    <p>
                        {erro}
                    </p>

                    <button onClick={carregarDevolucoes}>

                        <i className="bi bi-arrow-repeat"></i>

                        Tentar novamente

                    </button>

                </div>

            )}


            {/* ===================================================
                VAZIO
            =================================================== */}

            {!loading &&
                !erro &&
                devolucoes.length === 0 && (

                    <div className="itens-devolvidos-state">

                        <i className="bi bi-box-seam-fill"></i>

                        <h2>
                            Nenhum item devolvido
                        </h2>

                        <p>
                            Ainda não existem registros de devoluções
                            no sistema.
                        </p>

                    </div>

                )}


            {/* ===================================================
                HISTÓRICO
            =================================================== */}

            {!loading &&
                !erro &&
                devolucoes.length > 0 && (

                    <section className="devolucoes-list">

                        {devolucoes.map((devolucao, index) => {

                            const perdido =
                                devolucao.item_perdido;

                            const encontrado =
                                devolucao.item_encontrado;

                            const pessoaPerdeu =
                                perdido?.pessoa_perdeu;

                            const pessoaEncontrou =
                                encontrado?.pessoa_encontrou;


                            return (

                                <article
                                    className="devolucao-card"
                                    key={
                                        devolucao._id ??
                                        devolucao.id
                                    }
                                    style={{
                                        animationDelay:
                                            `${index * 0.05}s`
                                    }}
                                >

                                    {/* ===================================================
                                        HEADER
                                    =================================================== */}

                                    <div className="devolucao-card-header">

                                        <div>

                                            <span>
                                                DEVOLUÇÃO #{devolucao.id}
                                            </span>

                                            <h2>
                                                {perdido?.titulo ||
                                                    encontrado?.titulo ||
                                                    "Item sem título"}
                                            </h2>

                                        </div>


                                        <div className="devolucao-badge">

                                            <i className="bi bi-shield-fill-check"></i>

                                            <div>

                                                <strong>
                                                    Devolvido
                                                </strong>

                                                <span>
                                                    {formatarData(
                                                        devolucao.data_devolucao
                                                    )}
                                                </span>

                                            </div>

                                        </div>

                                    </div>


                                    {/* ===================================================
                                        COMPARAÇÃO DOS ITENS
                                    =================================================== */}

                                    <div className="devolucao-comparacao">


                                        {/* ===================================================
                                            ITEM PERDIDO
                                        =================================================== */}

                                        <div className="devolucao-item">

                                            <div className="devolucao-item-header">

                                                <div>

                                                    <span>
                                                        ITEM PERDIDO
                                                    </span>

                                                    <h3>
                                                        {perdido?.titulo ||
                                                            "Item não informado"}
                                                    </h3>

                                                </div>

                                                <div className="devolucao-item-id">
                                                    #{perdido?.id}
                                                </div>

                                            </div>


                                            <div className="devolucao-item-imagem">

                                                {getImagem(perdido) ? (

                                                    <img
                                                        src={getImagem(perdido)}
                                                        alt={
                                                            perdido?.titulo ||
                                                            "Item perdido"
                                                        }
                                                        className="devolucao-item-image"
                                                    />

                                                ) : (

                                                    <div className="devolucao-item-placeholder">

                                                        <i className="bi bi-image-fill"></i>

                                                    </div>

                                                )}

                                                <span className="devolucao-tipo devolucao-tipo-perdido">

                                                    <i className="bi bi-exclamation-circle-fill"></i>

                                                    Perdido

                                                </span>

                                            </div>


                                            <div className="devolucao-item-content">

                                                <p className="devolucao-description">

                                                    {perdido?.descricao ||
                                                        "Nenhuma descrição informada."}

                                                </p>


                                                <div className="devolucao-info">

                                                    <div className="devolucao-info-row">

                                                        <i className="bi bi-tag-fill"></i>

                                                        <div>

                                                            <span>
                                                                Categoria
                                                            </span>

                                                            <strong>
                                                                {perdido?.categoria ||
                                                                    "Não informada"}
                                                            </strong>

                                                        </div>

                                                    </div>


                                                    <div className="devolucao-info-row">

                                                        <i className="bi bi-geo-alt-fill"></i>

                                                        <div>

                                                            <span>
                                                                Local
                                                            </span>

                                                            <strong>
                                                                {perdido?.local ||
                                                                    "Não informado"}
                                                            </strong>

                                                        </div>

                                                    </div>


                                                    <div className="devolucao-info-row">

                                                        <i className="bi bi-calendar-x-fill"></i>

                                                        <div>

                                                            <span>
                                                                Data da perda
                                                            </span>

                                                            <strong>
                                                                {formatarDataSimples(
                                                                    perdido?.data_perda
                                                                )}
                                                            </strong>

                                                        </div>

                                                    </div>

                                                </div>


                                                {/* PESSOA QUE PERDEU */}

                                                <div className="devolucao-pessoa">

                                                    <div className="devolucao-avatar">

                                                        <i className="bi bi-person-fill"></i>

                                                    </div>

                                                    <div>

                                                        <span>
                                                            Pessoa que perdeu
                                                        </span>

                                                        <strong>
                                                            {pessoaPerdeu?.nome ||
                                                                "Usuário não informado"}
                                                        </strong>

                                                        <small>
                                                            @{pessoaPerdeu?.username ||
                                                                "usuário"}
                                                        </small>

                                                    </div>

                                                </div>

                                            </div>

                                        </div>


                                        {/* ===================================================
                                            CONECTOR
                                        =================================================== */}

                                        <div className="devolucao-conector">

                                            <div className="devolucao-conector-line"></div>

                                            <div className="devolucao-conector-icon">

                                                <i className="bi bi-arrow-left-right"></i>

                                            </div>

                                            <div className="devolucao-conector-line"></div>

                                        </div>


                                        {/* ===================================================
                                            ITEM ENCONTRADO
                                        =================================================== */}

                                        <div className="devolucao-item">

                                            <div className="devolucao-item-header">

                                                <div>

                                                    <span>
                                                        ITEM ENCONTRADO
                                                    </span>

                                                    <h3>
                                                        {encontrado?.titulo ||
                                                            "Item não informado"}
                                                    </h3>

                                                </div>

                                                <div className="devolucao-item-id">
                                                    #{encontrado?.id}
                                                </div>

                                            </div>


                                            <div className="devolucao-item-imagem">

                                                {getImagem(encontrado) ? (

                                                    <img
                                                        src={getImagem(encontrado)}
                                                        alt={
                                                            encontrado?.titulo ||
                                                            "Item encontrado"
                                                        }
                                                        className="devolucao-item-image"
                                                    />

                                                ) : (

                                                    <div className="devolucao-item-placeholder">

                                                        <i className="bi bi-image-fill"></i>

                                                    </div>

                                                )}

                                                <span className="devolucao-tipo devolucao-tipo-encontrado">

                                                    <i className="bi bi-search"></i>

                                                    Encontrado

                                                </span>

                                            </div>


                                            <div className="devolucao-item-content">

                                                <p className="devolucao-description">

                                                    {encontrado?.descricao ||
                                                        "Nenhuma descrição informada."}

                                                </p>


                                                <div className="devolucao-info">

                                                    <div className="devolucao-info-row">

                                                        <i className="bi bi-tag-fill"></i>

                                                        <div>

                                                            <span>
                                                                Categoria
                                                            </span>

                                                            <strong>
                                                                {encontrado?.categoria ||
                                                                    "Não informada"}
                                                            </strong>

                                                        </div>

                                                    </div>


                                                    <div className="devolucao-info-row">

                                                        <i className="bi bi-geo-alt-fill"></i>

                                                        <div>

                                                            <span>
                                                                Local
                                                            </span>

                                                            <strong>
                                                                {encontrado?.local ||
                                                                    "Não informado"}
                                                            </strong>

                                                        </div>

                                                    </div>


                                                    <div className="devolucao-info-row">

                                                        <i className="bi bi-calendar-check-fill"></i>

                                                        <div>

                                                            <span>
                                                                Data do encontro
                                                            </span>

                                                            <strong>
                                                                {formatarDataSimples(
                                                                    encontrado?.data_encontro
                                                                )}
                                                            </strong>

                                                        </div>

                                                    </div>

                                                </div>


                                                {/* PESSOA QUE ENCONTROU */}

                                                <div className="devolucao-pessoa">

                                                    <div className="devolucao-avatar">

                                                        <i className="bi bi-person-fill"></i>

                                                    </div>

                                                    <div>

                                                        <span>
                                                            Pessoa que encontrou
                                                        </span>

                                                        <strong>
                                                            {pessoaEncontrou?.nome ||
                                                                "Usuário não informado"}
                                                        </strong>

                                                        <small>
                                                            @{pessoaEncontrou?.username ||
                                                                "usuário"}
                                                        </small>

                                                    </div>

                                                </div>

                                            </div>

                                        </div>

                                    </div>


                                    {/* ===================================================
                                        RODAPÉ
                                    =================================================== */}

                                    <div className="devolucao-footer">


                                        <div className="devolucao-footer-info">

                                            <i className="bi bi-shield-check"></i>

                                            <div>

                                                <span>
                                                    Retirada realizada
                                                </span>

                                                <strong>
                                                    {formatarData(
                                                        devolucao.data_devolucao
                                                    )}
                                                </strong>

                                            </div>

                                        </div>


                                        <div className="devolucao-footer-observacao">

                                            <i className="bi bi-body-text"></i>

                                            <div>

                                                <span>
                                                    Observação
                                                </span>

                                                <p>
                                                    {devolucao.observacao ||
                                                        "Nenhuma observação registrada."}
                                                </p>

                                            </div>

                                        </div>

                                    </div>

                                </article>

                            );

                        })}

                    </section>

                )}

        </div>
    );
}