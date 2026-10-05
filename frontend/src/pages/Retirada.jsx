import { useEffect, useState,  useCallback } from "react";
import { Link, useParams } from "react-router-dom";
import { useWebSocket } from "../hooks/useWebsocket.jsx";
import { api } from "../services/api";
import "../style/pages/Retirada.css";

export default function Retirada() {
    const { id } = useParams();

    const [item, setItem] = useState(null);
    const [token, setToken] = useState(null);

    const [loading, setLoading] = useState(true);
    const [liberando, setLiberando] = useState(false);
    const [confirmado, setConfirmado] = useState(false);
    const [mensagemSucesso, setMensagemSucesso] = useState("");

    const [erro, setErro] = useState("");

        const handleWebSocketMessage = useCallback((data) => {

        console.log(
            "📨 Evento recebido:",
            data
        );


        if (data.type === "ITEM_RETIRADO") {

            setMensagemSucesso(
                data.message || "Item retirado com sucesso!"
            );

        }

    }, []);


    useWebSocket(
        id,
        handleWebSocketMessage
    );

    console.log(mensagemSucesso)

    useEffect(() => {
        async function buscarItem() {
            try {
                setLoading(true);
                setErro("");

                // Busca somente as informações do item.
                // O token NÃO é buscado neste momento.
                const data = await api(
                    "GET",
                    `/itens-encontrados/id/${id}`
                );

                // Verifica se o QR Code está disponível.
                const qrcodeUrl =
                    `/api/itens-encontrados/retirar/qrcode/${id}`;

                const respostaQRCode = await fetch(qrcodeUrl, {
                    method: "HEAD",
                });

                if (!respostaQRCode.ok) {
                    throw new Error(
                        "Este item não possui um QR Code disponível para retirada."
                    );
                }

                setItem(data);
            } catch (error) {
                console.error(error);

                setErro(
                    error.message ||
                    "Não foi possível carregar o item."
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

    async function confirmarRetirada() {
        try {
            setLiberando(true);
            setErro("");

            // O token só é solicitado após a confirmação.
            const dataToken = await api(
                "GET",
                `/itens-encontrados/retirar/token/${id}`
            );

            setToken(dataToken.item_token);
            setConfirmado(true);
        } catch (error) {
            console.error(error);

            setErro(
                error.message ||
                "Não foi possível liberar o QR Code para retirada."
            );
        } finally {
            setLiberando(false);
        }
    }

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

    if (erro && !item) {
        return (
            <main className="retirada">
                <div className="retirada-container">
                    <div className="retirada-erro">

                        <i class="bi bi-info-circle-fill"></i>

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

            {mensagemSucesso && (
                <div className="mensagem-sucesso">
                    ✅ {mensagemSucesso}
                </div>
            )}

            <div className="retirada-container">

                <header className="retirada-header">

                    <span className="retirada-eyebrow">
                        Retirada
                    </span>

                    <h1>
                        {confirmado
                            ? "Retirada liberada"
                            : "Confirme a retirada"}
                    </h1>

                    <p>
                        {confirmado
                            ? "Apresente o QR Code abaixo para confirmar a retirada do item."
                            : "Confira cuidadosamente as informações do item antes de liberar o código de retirada."
                        }
                    </p>

                </header>

                {!confirmado ? (

                    /*
                     * ==========================================
                     * TELA DE CONFIRMAÇÃO
                     * ==========================================
                     */

                    <div className="retirada-card retirada-confirmacao">

                        <div className="retirada-confirmacao-icon">
                            <i class="bi bi-shield-fill-check"></i>
                        </div>

                        <div className="retirada-confirmacao-content">

                            <span className="retirada-confirmacao-eyebrow">
                                Antes de continuar
                            </span>

                            <h2>
                                Confirme e confira o item antes de liberar o código
                            </h2>

                            <p>
                                Ao confirmar a retirada, você declara que o item apresentado corresponde ao item que deseja recuperar e que ele é, de fato, seu.

                                Esta confirmação ficará registrada no sistema e seu usuário será vinculado à retirada deste item. Seus dados serão associados ao processo de retirada para fins de identificação, registro e confirmação da entrega. 
                            </p>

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

                        <div className="retirada-confirmacao-check">

                            <i className="fa-solid fa-circle-info"></i>

                            <span>
                                O código de retirada é exclusivo para este
                                item. Após liberá-lo, apresente o QR Code no
                                momento da retirada.
                            </span>

                        </div>

                        {erro && (
                            <div className="retirada-confirmacao-erro">

                                <i className="fa-solid fa-circle-exclamation"></i>

                                <span>
                                    {erro}
                                </span>

                            </div>
                        )}

                        <button
                            type="button"
                            className="retirada-confirmar-btn"
                            onClick={confirmarRetirada}
                            disabled={liberando}
                        >
                            {liberando ? (
                                <>
                                    <span className="retirada-button-spinner"></span>
                                    Liberando código...
                                </>
                            ) : (
                                <>
                                    <i className="fa-solid fa-lock-open"></i>
                                    Confirmar e liberar retirada
                                </>
                            )}
                        </button>

                    </div>

                ) : (

                    /*
                     * ==========================================
                     * QR CODE LIBERADO
                     * ==========================================
                     */

                    <div className="retirada-card">

                        <section className="retirada-qrcode">

                            <div className="retirada-qrcode-status">
                                <i className="fa-solid fa-circle-check"></i>

                                <span>
                                    Retirada liberada
                                </span>
                            </div>

                            <div className="retirada-qrcode-box">

                                <img
                                    src={`/api/itens-encontrados/retirar/qrcode/${id}`}
                                    alt="QR Code para retirada"
                                />

                            </div>

                            <div className="retirada-token">

                                <span>
                                    Token de retirada
                                </span>

                                <strong>
                                    {token}
                                </strong>

                            </div>

                            <p>
                                Apresente este QR Code para confirmar
                                a retirada do item.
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

                )}

            </div>

        </main>
    );
}
