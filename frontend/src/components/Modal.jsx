import { useEffect, useState } from "react"
import "../style/components/Modal.css"

function Modal({
    isOpen,
    onClose,
    item,
    modo = "perdeu",
    onSubmit,
}) {
    const [mensagem, setMensagem] = useState("")
    const [contato, setContato] = useState("")
    const [local, setLocal] = useState("")
    const [enviando, setEnviando] = useState(false)

    function handleClose() {
        setMensagem("")
        setContato("")
        setLocal("")
        setEnviando(false)

        if (typeof onClose === "function") {
            onClose()
        }
    }

    useEffect(() => {
        function handleEscape(event) {
            if (event.key === "Escape") {
                handleClose()
            }
        }

        if (isOpen) {
            document.addEventListener("keydown", handleEscape)
            document.body.style.overflow = "hidden"
        }

        return () => {
            document.removeEventListener("keydown", handleEscape)
            document.body.style.overflow = ""
        }
    }, [isOpen, onClose])

    if (!isOpen) return null

    const encontrou = modo === "encontrou"

    async function handleSubmit(event) {
        event.preventDefault()

        setEnviando(true)

        try {
            if (typeof onSubmit === "function") {
                await onSubmit({
                    itemId: item?.id,
                    mensagem,
                    contato,
                    local: encontrou ? local : undefined,
                    tipo: modo,
                })
            }

            handleClose()
        } catch (error) {
            console.error("Erro ao enviar:", error)
        } finally {
            setEnviando(false)
        }
    }

    return (
        <div
            className="modal-overlay"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) {
                    handleClose()
                }
            }}
        >
            <div
                className="modal"
                role="dialog"
                aria-modal="true"
                aria-labelledby="modal-title"
            >
                <button
                    type="button"
                    className="modal-close"
                    onClick={handleClose}
                    aria-label="Fechar"
                >
                    <i className="bi bi-x-lg"></i>
                </button>

                <div
                    className={
                        encontrou
                            ? "modal-icon modal-icon-found"
                            : "modal-icon modal-icon-lost"
                    }
                >
                    <i
                        className={
                            encontrou
                                ? "bi bi-check-circle-fill"
                                : "bi bi-box-seam-fill"
                        }
                    ></i>
                </div>

                <div className="modal-header">
                    <span className="modal-label">
                        {encontrou
                            ? "Objeto encontrado"
                            : "Objeto perdido"}
                    </span>

                    <h2 id="modal-title">
                        {encontrou
                            ? "Você encontrou este objeto?"
                            : "Este objeto é seu?"}
                    </h2>

                    <p>
                        {encontrou
                            ? "Informe alguns detalhes para que o dono possa confirmar e entrar em contato."
                            : "Confirme algumas informações para ajudar a comprovar que o objeto realmente pertence a você."}
                    </p>
                </div>

                {item && (
                    <div className="modal-item">
                        <div className="modal-item-image">
                            {item.foto ? (
                                <img
                                    src={item.foto}
                                    alt={item.titulo}
                                />
                            ) : (
                                <i className="bi bi-image"></i>
                            )}
                        </div>

                        <div className="modal-item-info">
                            <strong>{item.titulo}</strong>

                            <span>
                                {item.categoria ||
                                    "Categoria não informada"}
                            </span>
                        </div>
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    {encontrou && (
                        <div className="modal-field">
                            <label htmlFor="local">
                                Onde você encontrou?
                            </label>

                            <div className="modal-input">
                                <i className="bi bi-geo-alt"></i>

                                <input
                                    id="local"
                                    type="text"
                                    value={local}
                                    onChange={(event) =>
                                        setLocal(event.target.value)
                                    }
                                    placeholder="Ex.: Pátio da escola"
                                    required
                                />
                            </div>
                        </div>
                    )}

                    <div className="modal-field">
                        <label htmlFor="mensagem">
                            {encontrou
                                ? "Detalhes"
                                : "Como você pode comprovar?"}
                        </label>

                        <textarea
                            id="mensagem"
                            value={mensagem}
                            onChange={(event) =>
                                setMensagem(event.target.value)
                            }
                            placeholder={
                                encontrou
                                    ? "Conte algum detalhe sobre onde ou como encontrou..."
                                    : "Conte algum detalhe que somente o dono poderia saber..."
                            }
                            rows="4"
                            required
                        />
                    </div>

                    <div className="modal-field">
                        <label htmlFor="contato">
                            Como podemos entrar em contato?
                        </label>

                        <div className="modal-input">
                            <i className="bi bi-chat-dots"></i>

                            <input
                                id="contato"
                                type="text"
                                value={contato}
                                onChange={(event) =>
                                    setContato(event.target.value)
                                }
                                placeholder="E-mail ou telefone"
                                required
                            />
                        </div>
                    </div>

                    <div className="modal-warning">
                        <i className="bi bi-shield-check"></i>

                        <p>
                            Não compartilhe senhas ou informações
                            sensíveis. Use apenas informações
                            necessárias para confirmar o objeto.
                        </p>
                    </div>

                    <div className="modal-actions">
                        <button
                            type="button"
                            className="modal-cancel"
                            onClick={handleClose}
                            disabled={enviando}
                        >
                            Cancelar
                        </button>

                        <button
                            type="submit"
                            className={
                                encontrou
                                    ? "modal-submit modal-submit-found"
                                    : "modal-submit"
                            }
                            disabled={enviando}
                        >
                            {enviando ? (
                                <>
                                    <i className="bi bi-arrow-repeat modal-loading"></i>
                                    Enviando...
                                </>
                            ) : (
                                <>
                                    {encontrou
                                        ? "Registrar encontro"
                                        : "Confirmar objeto"}

                                    <i className="bi bi-arrow-right"></i>
                                </>
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    )
}

export default Modal