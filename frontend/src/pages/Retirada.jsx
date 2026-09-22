import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { api } from "../services/api";
import "../style/pages/Retirada.css";

export default function Retirada() {

    const { id } = useParams();

    const [item, setItem] = useState(null);
    const [token, setToken] = useState(null)
    const [loading, setLoading] = useState(true);
    const [erro, setErro] = useState("");

    useEffect(() => {
        async function buscarItem() {
            try {
                setLoading(true);
                setErro("");

                // Busca o item
                const data = await api(
                    "GET",
                    `/itens-encontrados/id/${id}`
                );

                // Verifica se existe QR Code
                const qrcodeUrl = `/api/itens-encontrados/retirar/qrcode/${id}`;
                const tokenUrl = `/itens-encontrados/retirar/token/${id}`;

                const respostaQRCode = await fetch(qrcodeUrl, {
                    method: "HEAD",
                });

                if (!respostaQRCode.ok) {
                    throw new Error(
                        "Este item não possui um QR Code disponível para retirada."
                    );
                }

                // Busca o token
                const dataToken = await api("GET", tokenUrl);

                setItem(data);
                setToken(dataToken.item_token);

            } catch (error) {
                console.error(error);

                setErro(
                    error.message || "Não foi possível carregar o item."
                );

                setItem(null);
            } finally {
                setLoading(false);
            }
        }

        if (id) {
            buscarItem();
        } else {
            setErro("ID do item não informado.");
            setLoading(false);
        }
    }, [id]);


    if (loading) {
        return (
            <main className="retirada">
                <div className="retirada-container">
                    <div className="retirada-loading">

                        <div className="retirada-spinner"></div>

                        <span>
                            Carregando informações do item...
                        </span>

                    </div>
                </div>
            </main>
        );
    }

    if (erro) {
        return (
            <main className="retirada">
                <div className="retirada-container">
                    <div className="retirada-erro">

                        <i className="fa-solid fa-circle-exclamation"></i>

                        <h2>
                            Não foi possível carregar o item
                        </h2>

                        <p>
                            {erro}
                        </p>

                    </div>
                </div>
            </main>
        );
    }

    if (!item) {
        return (
            <main className="retirada">
                <div className="retirada-container">
                    <div className="retirada-erro">

                        <i className="fa-solid fa-box-open"></i>

                        <h2>
                            Item não encontrado
                        </h2>

                        <p>
                            O item solicitado não existe ou não está
                            mais disponível.
                        </p>

                    </div>
                </div>
            </main>
        );
    }

    return (
        <main className="retirada">

            <div className="retirada-container">

                <header className="retirada-header">

                    <span className="retirada-eyebrow">
                        Retirada
                    </span>

                    <h1>
                        Retire seu item
                    </h1>

                    <p>
                        Confira as informações abaixo e apresente
                        o QR Code para realizar a retirada.
                    </p>

                </header>

                <div className="retirada-card">

                    <section className="retirada-qrcode">

                        <div className="retirada-qrcode-box">

                            <img
                                src={`/api/itens-encontrados/retirar/qrcode/${id}`}
                                alt="QR Code para retirada"
                            />

                        </div>

                        <h2>
                            {token}
                        </h2>

                        <p>
                            Apresente este QR Code
                            para confirmar a retirada do item.
                        </p>

                    </section>

                    <div className="retirada-aviso">

                        <i className="bi bi-info-circle-fill"></i>

                        <span>
                            Mantenha este QR Code disponível durante
                            a retirada. Ele será utilizado para
                            identificar o item e confirmar a entrega.
                        </span>

                    </div>

                    <section className="retirada-item">

                        <div className="retirada-item-header">

                            <span>
                                Item encontrado
                            </span>

                            <h2>
                                {item.titulo}
                            </h2>

                        </div>

                        <div className="retirada-info-grid">

                            <div className="retirada-info">

                                <span className="retirada-info-label">
                                    Categoria
                                </span>

                                <span className="retirada-info-value">
                                    {item.categoria}
                                </span>

                            </div>

                            <div className="retirada-info">

                                <span className="retirada-info-label">
                                    Local
                                </span>

                                <span className="retirada-info-value">
                                    {item.local}
                                </span>

                            </div>

                            <div className="retirada-info retirada-info-full">

                                <span className="retirada-info-label">
                                    Descrição
                                </span>

                                <span className="retirada-info-value">
                                    {item.descricao}
                                </span>

                            </div>

                            <div className="nome-pessoa">
                                Encontrado por{" "}
                                <Link
                                    className="link-perfil"
                                    to={`/${item.pessoa_encontrou.username}`}
                                >
                                    {item.pessoa_encontrou.nome}
                                </Link>
                            </div>

                        </div>

                    </section>

                </div>

            </div>

        </main>
    );
}
