import { useEffect, useState } from "react"
import { useNavigate, useSearchParams } from "react-router-dom"
import { Helmet } from "react-helmet-async"
import slugify from "../utils/slugify"
import { api } from "../services/api"
import "../style/pages/PublicarItem.css"
import Mapa from "../components/Mapa"

function PublicarItem() {
    const navigate = useNavigate()
    const [searchParams, setSearchParams] = useSearchParams()

    const tipoParams = searchParams.get("tipo") || "perdido"
    const itemParams = searchParams.get("item") || ""
    const catParams = searchParams.get("categoria") || ""
    const descParams = ""
    const dataParams = ""

    const [tipo, setTipo] = useState(
        tipoParams === "encontrado" ? "encontrado" : "perdido"
    )

    const [titulo, setTitulo] = useState(itemParams)
    const [categoria, setCategoria] = useState(catParams)
    const [descricao, setDescricao] = useState(descParams)
    const [data, setData] = useState(dataParams)
    const [localizacao, setLocalizacao] = useState(null)

    const [foto, setFoto] = useState(null)
    const [fotoPreview, setFotoPreview] = useState(null)

    const [enviando, setEnviando] = useState(false)
    const [erro, setErro] = useState("")

    const categorias = [
        "Eletrônicos",
        "Documentos",
        "Chaves",
        "Roupas e acessórios",
        "Carteiras e bolsas",
        "Livros e material escolar",
        "Outros",
    ]

    /* =========================================================
    ADICIONAR FOTO
    ========================================================= */

    function adicionarFoto(arquivo) {
        if (!arquivo) return

        if (!arquivo.type.startsWith("image/")) {
            setErro("Selecione ou cole um arquivo de imagem válido.")
            return
        }

        setErro("")

        setFoto(arquivo)
        setFotoPreview(URL.createObjectURL(arquivo))
    }

    /* =========================================================
    SELECIONAR FOTO PELO INPUT
    ========================================================= */

    function handleFotoChange(e) {
        const arquivo = e.target.files?.[0]

        if (arquivo) {
            adicionarFoto(arquivo)
        }

        // Permite selecionar novamente o mesmo arquivo
        e.target.value = ""
    }

    /* =========================================================
    COLAR FOTO COM CTRL + V
    ========================================================= */

    function handlePaste(e) {
        const items = e.clipboardData?.items

        if (!items) return

        const imagem = Array.from(items).find((item) =>
            item.type.startsWith("image/")
        )

        if (!imagem) return

        const arquivo = imagem.getAsFile()

        if (!arquivo) return

        e.preventDefault()

        adicionarFoto(arquivo)
    }

    /* =========================================================
    REMOVER FOTO
    ========================================================= */

    function removerFoto(e) {
        e.preventDefault()
        e.stopPropagation()

        setFoto(null)
        setFotoPreview(null)
    }

    /* =========================================================
    LIBERAR URL DA IMAGEM
    ========================================================= */

    useEffect(() => {
        if (!fotoPreview) return

        return () => {
            URL.revokeObjectURL(fotoPreview)
        }
    }, [fotoPreview])

    function alterarTipo(novoTipo) {
        setTipo(novoTipo)

        setSearchParams((params) => {
            params.set("tipo", novoTipo)
            return params
        })
    }

    async function handleSubmit(e) {
        e.preventDefault()
        setErro("")

        if (
            !titulo.trim() ||
            !categoria ||
            !descricao.trim() ||
            !localizacao ||
            !data
        ) {
            setErro("Preencha todos os campos obrigatórios.")
            return
        }

        setEnviando(true)

        try {
            const isFound = tipo === "encontrado"

            const endpoint = isFound
                ? "/itens-encontrados"
                : "/itens-perdidos"

            const formData = new FormData()

            formData.append("titulo", titulo)
            formData.append("categoria", categoria)
            formData.append("descricao", descricao)
            formData.append(
                "localizacao_x",
                localizacao.x
            )

            formData.append(
                "localizacao_y",
                localizacao.y
            )

            formData.append(
                "zona_id",
                localizacao.zonaId ?? ""
            )

            formData.append(
                "zona_nome",
                localizacao.zonaNome
            )

            formData.append(
                "tipo_localizacao",
                localizacao.tipo
            )


            formData.append(
                isFound ? "data_encontro" : "data_perda",
                data
            )

            if (foto) {
                formData.append("foto", foto)
            }

            const resultado = await api("POST", endpoint, formData)

            if (!resultado?.id) {
                setErro("Não foi possível publicar o item. Tente novamente.")
                return
            }

            navigate(`/item/${tipo}/${slugify(resultado.titulo)}`)
        } catch (err) {
            console.error(err)

            setErro(
                err?.message ||
                "Ocorreu um erro inesperado. Tente novamente."
            )
        } finally {
            setEnviando(false)
        }
    }

    return (
        <>
            <Helmet>
                <title>Zyrax Lost | Publicar item</title>

                <meta
                    name="description"
                    content="Publique um item perdido ou encontrado e ajude a comunidade a reencontrar seus pertences."
                />

                <meta name="robots" content="index, follow" />
            </Helmet>


            <main
                className="publicar-item"
                onPaste={handlePaste}
            >
                <div className="publicar-container">

                    <div className="publicar-header">
                        <span className="publicar-eyebrow">
                            Nova publicação
                        </span>

                        <h1>Publicar um item</h1>

                        <p>
                            Perdeu ou encontrou algum objeto? Preencha as
                            informações abaixo para ajudar a comunidade.
                        </p>
                    </div>

                    <div className="tipo-switch">
                        <button
                            type="button"
                            className={
                                tipo === "perdido"
                                    ? "tipo-btn tipo-btn-active tipo-lost"
                                    : "tipo-btn"
                            }
                            onClick={() => alterarTipo("perdido")}
                        >
                            <i className="bi bi-exclamation-circle-fill"></i>
                            Perdi um objeto
                        </button>

                        <button
                            type="button"
                            className={
                                tipo === "encontrado"
                                    ? "tipo-btn tipo-btn-active tipo-found"
                                    : "tipo-btn"
                            }
                            onClick={() => alterarTipo("encontrado")}
                        >
                            <i className="bi bi-check-circle-fill"></i>
                            Encontrei um objeto
                        </button>
                    </div>

                    <form className="publicar-card" onSubmit={handleSubmit}>

                        <label className="foto-upload" htmlFor="foto-input">

                        {fotoPreview ? (
                            <div className="foto-preview">

                                <img
                                    src={fotoPreview}
                                    alt="Pré-visualização do item"
                                />

                                <button
                                    type="button"
                                    className="foto-remove"
                                    onClick={removerFoto}
                                    title="Remover imagem"
                                >
                                    <i className="bi bi-x-lg"></i>
                                </button>

                            </div>
                        ) : (
                            <div className="foto-placeholder">

                                <i className="bi bi-camera-fill"></i>

                                <span>Adicione uma imagem do item</span>

                                <small>
                                    Clique para selecionar ou use Ctrl + V para colar
                                </small>

                                <small>PNG, JPG ou outras imagens</small>

                            </div>
                        )}

                        <input
                            id="foto-input"
                            type="file"
                            accept="image/*"
                            onChange={handleFotoChange}
                            hidden
                        />

                    </label>

                        <div className="publicar-fields">

                            <div className="campo">
                                <label htmlFor="titulo">Item</label>

                                <input
                                    id="titulo"
                                    type="text"
                                    placeholder="Ex: Chaveiro com fita azul"
                                    value={titulo}
                                    onChange={(e) =>
                                        setTitulo(e.target.value)
                                    }
                                />
                            </div>

                            <div className="campo">
                                <label htmlFor="categoria">
                                    Categoria
                                </label>

                                <select
                                    id="categoria"
                                    value={categoria}
                                    onChange={(e) =>
                                        setCategoria(e.target.value)
                                    }
                                >
                                    <option value="">
                                        Selecione uma categoria
                                    </option>

                                    {categorias.map((c) => (
                                        <option key={c} value={c}>
                                            {c}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="campo campo-full">
                                <label htmlFor="descricao">
                                    Descrição
                                </label>

                                <textarea
                                    id="descricao"
                                    rows={4}
                                    placeholder="Descreva o item com o máximo de detalhes possível..."
                                    value={descricao}
                                    onChange={(e) =>
                                        setDescricao(e.target.value)
                                    }
                                />
                            </div>

                            <div className="campo campo-full">
                                <label htmlFor="data">
                                    {tipo === "encontrado"
                                        ? "Data em que encontrou"
                                        : "Data em que perdeu"}
                                </label>

                                <input
                                    id="data"
                                    type="date"
                                    value={data}
                                    onChange={(e) =>
                                        setData(e.target.value)
                                    }
                                />
                            </div>

                        </div>
                        <div className="campo campo-full">
                            <label htmlFor="mapa">
                                {tipo === "encontrado"
                                    ? "Insira a baixo o local onde o item foi encontrado"
                                    : "Insira abaixo o local aproximado onde você perdeu o item"}
                            </label>
                            <Mapa
                                modo="input"
                                onLocalSelecionado={setLocalizacao}
                            />
                        </div>

                        {erro && (
                            <div className="publicar-erro">
                                <i className="bi bi-exclamation-triangle-fill"></i>
                                {erro}
                            </div>
                        )}

                        <button
                            type="submit"
                            className="publicar-button"
                            disabled={enviando}
                        >
                            {enviando ? (
                                <>
                                    <span className="publicar-spinner"></span>
                                    Publicando...
                                </>
                            ) : (
                                <>
                                    Publicar item
                                    <i className="bi bi-arrow-right"></i>
                                </>
                            )}
                        </button>

                    </form>
                </div>
            </main>
        </>
    )
}

export default PublicarItem