import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";

import { api, API_URL } from "../../services/api";
import "../../style/Pages/Retirada.css";

function getUsuarioId(usuario) {
  return usuario?.id ?? usuario?._id ?? null;
}

export default function Retirada() {

    const [token, setToken] = useState("");

    const [item, setItem] = useState(null);
    const [Usuarios, setUsuarios] = useState([]);
    const [pessoaRetirouId, setPessoaRetirouId] = useState("");

    const [loading, setLoading] = useState(false);
    const [retirando, setRetirando] = useState(false);

    const [scannerAberto, setScannerAberto] = useState(false);
    const [confirmado, setConfirmado] = useState(false);

    const [erro, setErro] = useState("");

    const scannerRef = useRef(null);
    const scannerInstance = useRef(null);

    /* =====================================================
       LIMPAR SCANNER
    ===================================================== */

    async function pararScanner() {
        try {
            if (scannerInstance.current) {

                await scannerInstance.current.stop();

                await scannerInstance.current.clear();

                scannerInstance.current = null;
            }
        } catch (error) {
            console.error(
                "Erro ao parar scanner:",
                error
            );
        }
    }

    /* =====================================================
       ABRIR SCANNER
    ===================================================== */

    async function abrirScanner() {

        setErro("");

        setScannerAberto(true);

        /*
         * Importação dinâmica para carregar o leitor
         * somente quando necessário.
         */

        try {

            const {
                Html5Qrcode
            } = await import("html5-qrcode");

            scannerInstance.current =
                new Html5Qrcode("retirada-reader");

            await scannerInstance.current.start(

                {
                    facingMode: "environment"
                },

                {
                    fps: 10,

                    qrbox: {
                        width: 250,
                        height: 250
                    }
                },

                async (texto) => {

                    /*
                     * QR Code encontrado.
                     */

                    await pararScanner();

                    setScannerAberto(false);

                    processarCodigo(texto);
                },

                () => {
                    /*
                     * Erros de leitura são ignorados
                     * enquanto a câmera está procurando
                     * um QR Code.
                     */
                }
            );

        } catch (error) {

            console.error(
                "Erro ao iniciar leitor:",
                error
            );

            setScannerAberto(false);

            setErro(
                "Não foi possível acessar a câmera. Verifique as permissões do navegador."
            );
        }
    }

    async function lerQrDaImagem(event) {
        const arquivo = event.target.files?.[0];

        if (!arquivo) {
            return;
        }

        setErro("");
        setLoading(true);

        try {
            const { Html5Qrcode } = await import("html5-qrcode");

            const scanner = new Html5Qrcode("retirada-reader-imagem");

            const texto = await scanner.scanFile(arquivo, true);

            await scanner.clear();

            await processarCodigo(texto);

        } catch (error) {
            console.error("Erro ao ler QR Code da imagem:", error);

            setErro(
                "Não foi possível encontrar um QR Code válido nessa imagem."
            );

            setLoading(false);
        }

        // Permite selecionar a mesma imagem novamente
        event.target.value = "";
    }

    /* =====================================================
       FECHAR SCANNER
    ===================================================== */

    async function fecharScanner() {

        await pararScanner();

        setScannerAberto(false);
    }

    /* =====================================================
       DESMONTAR
    ===================================================== */

    useEffect(() => {

        loadUsuarios();

        return () => {

            if (scannerInstance.current) {

                scannerInstance.current
                    .stop()
                    .catch(() => {});

                scannerInstance.current = null;
            }
        };

    }, []);

    async function loadUsuarios() {
        try {
    
          const data = await api("GET", "/usuarios");
    
          setUsuarios(Array.isArray(data) ? data : []);
        } catch (err) {
          console.error("Erro ao carregar usuários:", err);
    
          setUsuarios([]);
    
          addToast({
            type: "error",
            title: "Erro",
            message: "Não foi possível carregar os usuários.",
          });
        }
      }

    /* =====================================================
       PROCESSAR QR / TOKEN
    ===================================================== */

    async function processarCodigo(codigo) {

        try {

            setLoading(true);

            setErro("");

            setItem(null);

            let tokenFinal = codigo.trim();

            /*
             * O seu QR Code atualmente contém JSON:
             *
             * {
             *   usuarioId: ...,
             *   token: ...
             * }
             *
             * Então primeiro tentamos interpretar
             * o conteúdo como JSON.
             */

            try {

                const qrData = JSON.parse(tokenFinal);

                if (qrData?.token) {

                    tokenFinal = qrData.token;
                }

            } catch {
                /*
                 * Não é JSON.
                 *
                 * Nesse caso o próprio conteúdo
                 * é tratado como token.
                 */
            }

            if (!tokenFinal) {

                throw new Error(
                    "Token ou QR Code não informado."
                );
            }

            setToken(tokenFinal);

            /*
             * Busca o item através do token.
             */

            const data = await api(
                "POST",
                "/itens-encontrados/retirar/consultar",
                {
                    token: tokenFinal
                }
            );

            if (!data) {

                throw new Error(
                    "Nenhum item encontrado para este código."
                );
            }

            setItem(data);

        } catch (error) {

            console.error(
                "Erro ao consultar retirada:",
                error
            );

            setErro(
                error?.message ||
                "Token inválido ou item não encontrado."
            );

        } finally {

            setLoading(false);
        }
    }

    /* =====================================================
       SUBMIT TOKEN
    ===================================================== */

    async function consultarToken(event) {

        event.preventDefault();

        if (!token.trim()) {

            setErro(
                "Digite ou cole um token."
            );

            return;
        }

        await processarCodigo(token);
    }

    /* =====================================================
       CONFIRMAR RETIRADA
    ===================================================== */

    async function confirmarRetirada() {

        if (!item) {
            return;
        }

        try {

            setRetirando(true);

            setErro("");

            const itemEncontradoId =
                item.id ??
                item._id;

            /*
             * Caso o item tenha vínculo com um item perdido.
             */

            const itemPerdidoId =
                item.item_perdido_id?.id ??
                item.item_perdido_id ??
                null;

            /*
             * Pessoa que perdeu o item.
             */

            const pessoaPerdeuId =
                item.pessoa_perdeu?.id ??
                item.pessoa_perdeu?._id ??
                item.pessoa_perdeu_id ??
                null;

            /*
             * Pessoa que encontrou.
             */

            const pessoaEncontrou =
                item.pessoa_encontrou?.nome ??

            console.log(item)

            console.table(
                {
                    item_perdido_id: itemPerdidoId,

                    item_encontrado_id:
                        itemEncontradoId,

                    pessoa_retirou_id:
                        pessoaRetirouId,

                    pessoa_perdeu_id:
                        pessoaPerdeuId,

                    pessoa_encontrou:
                        pessoaEncontrou,

                    observacao:
                        "Retirada realizada mediante validação do QR Code/token."
                }
            )

            await api(
                "POST",
                "/itens-devolvidos",
                {
                    item_perdido_id: itemPerdidoId,

                    item_encontrado_id:
                        itemEncontradoId,

                    pessoa_retirou_id:
                        pessoaRetirouId,

                    pessoa_perdeu_id:
                        pessoaPerdeuId,

                    pessoa_encontrou:
                        pessoaEncontrou,

                    observacao:
                        "Retirada realizada mediante validação do QR Code/token."
                }
            );

            setConfirmado(true);

        } catch (error) {

            console.error(
                "Erro ao registrar retirada:",
                error
            );

            setErro(
                error?.message ||
                "Não foi possível registrar a retirada."
            );

        } finally {

            setRetirando(false);
        }
    }

    /* =====================================================
       RESET
    ===================================================== */

    function novaRetirada() {

        setToken("");

        setItem(null);

        setErro("");

        setConfirmado(false);
    }

    /* =====================================================
       LOADING
    ===================================================== */

    if (loading) {

        return (
            <main className="retirada">

                <div className="retirada-container">

                    <div className="retirada-loading">

                        <div className="retirada-spinner"></div>

                        <span>
                            Consultando item...
                        </span>

                    </div>

                </div>

            </main>
        );
    }

    /* =====================================================
       SUCESSO
    ===================================================== */

    if (confirmado) {

        return (
            <main className="retirada">

                <div className="retirada-container">

                    <header className="retirada-header">

                        <span className="retirada-eyebrow">
                            Retirada
                        </span>

                        <h1>
                            Retirada registrada
                        </h1>

                        <p>
                            O item foi retirado e a devolução
                            foi registrada no sistema.
                        </p>

                    </header>

                    <div className="retirada-card retirada-sucesso">

                        <div className="retirada-sucesso-icon">

                            <i className="bi bi-check-circle-fill"></i>

                        </div>

                        <h2>
                            Retirada concluída!
                        </h2>

                        <p>
                            O item foi marcado como devolvido.
                        </p>

                        <section className="retirada-item">

                            <div className="retirada-item-header">

                                <span>
                                    Item
                                </span>

                                <h2>
                                    {item?.titulo}
                                </h2>

                            </div>

                        </section>

                        <button
                            type="button"
                            className="retirada-confirmar-btn"
                            onClick={novaRetirada}
                        >
                            <i className="bi bi-arrow-repeat"></i>

                            Nova retirada
                        </button>

                    </div>

                </div>

            </main>
        );
    }

    /* =====================================================
       RENDER
    ===================================================== */

    return (
        <main className="retirada">

            <div className="retirada-container">

                {/* =================================================
                   LEITOR
                ================================================= */}

                <div className="retirada-card retirada-leitor">

                    <div className="retirada-leitor-icon">

                        <i className="bi bi-qr-code-scan"></i>

                    </div>

                    <h2>
                        Ler QR Code
                    </h2>

                    <p>
                        Utilize a câmera do dispositivo para
                        escanear o QR Code apresentado pelo
                        responsável pela retirada.
                    </p>

                    {!scannerAberto ? (

                        <div className="retirada-opcoes-scanner">

                            <button
                                type="button"
                                className="retirada-confirmar-btn"
                                onClick={abrirScanner}
                            >
                                <i className="bi bi-camera-fill"></i>
                                Usar câmera
                            </button>

                            <label
                                htmlFor="qr-imagem"
                                className="retirada-imagem-btn"
                            >
                                <i className="bi bi-image-fill"></i>
                                Ler imagem
                            </label>

                            <input
                                id="qr-imagem"
                                type="file"
                                accept="image/*"
                                onChange={lerQrDaImagem}
                                hidden
                            />

                            {/* Container usado pelo html5-qrcode para ler a imagem */}
                            <div
                                id="retirada-reader-imagem"
                                style={{ display: "none" }}
                            ></div>

                        </div>

                    ) : (

                        <div className="retirada-scanner-container">

                            <div
                                id="retirada-reader"
                                ref={scannerRef}
                                className="retirada-reader"
                            ></div>

                            <button
                                type="button"
                                className="retirada-cancelar-btn"
                                onClick={fecharScanner}
                            >
                                Cancelar leitura
                            </button>

                        </div>

                    )}

                </div>

                {/* =================================================
                   SEPARADOR
                ================================================= */}

                <div className="retirada-separador">

                    <span></span>

                    <strong>
                        OU
                    </strong>

                    <span></span>

                </div>

                {/* =================================================
                   TOKEN
                ================================================= */}

                {!item && (

                    <div className="retirada-card retirada-token-card">

                        <div className="retirada-token-icon">

                            <i className="bi bi-key-fill"></i>

                        </div>

                        <div>

                            <h2>
                                Informar token
                            </h2>

                            <p>
                                Caso não seja possível utilizar a
                                câmera, digite o token manualmente.
                            </p>

                        </div>

                        <form
                            className="retirada-token-form"
                            onSubmit={consultarToken}
                        >

                            <input
                                type="text"
                                value={token}
                                onChange={(event) =>
                                    setToken(event.target.value)
                                }
                                maxLength={6}
                                placeholder="Digite o token de retirada"
                                autoComplete="off"
                            />

                            <button
                                type="submit"
                                disabled={!token.trim()}
                            >
                                <i className="bi bi-search"></i>

                                Consultar
                            </button>

                        </form>

                    </div>

                )}

                {/* =================================================
                   ERRO
                ================================================= */}

                {erro && (

                    <div className="retirada-confirmacao-erro">

                        <i className="bi bi-exclamation-circle-fill"></i>

                        <span>
                            {erro}
                        </span>

                    </div>

                )}

                {/* =================================================
                   ITEM ENCONTRADO
                ================================================= */}

                {item && (

                    <div className="retirada-card">

                        <div className="retirada-item-header">

                            <span>
                                Item encontrado
                            </span>

                            <h2>
                                {item.titulo}
                            </h2>

                        </div>

                        {item.foto && (

                            <div className="retirada-item-image">

                                <img
                                    src={
                                        `${API_URL}/uploads/${item.foto}`
                                    }
                                    alt={item.titulo}
                                />

                            </div>

                        )}

                        <div className="retirada-info-grid">

                            <div className="retirada-info">

                                <span className="retirada-info-label">
                                    Categoria
                                </span>

                                <span className="retirada-info-value">
                                    {item.categoria || "-"}
                                </span>

                            </div>

                            <div className="retirada-info">

                                <span className="retirada-info-label">
                                    Local
                                </span>

                                <span className="retirada-info-value">
                                    {item.local || "-"}
                                </span>

                            </div>

                            <div className="retirada-info retirada-info-full">

                                <span className="retirada-info-label">
                                    Descrição
                                </span>

                                <span className="retirada-info-value">
                                    {item.descricao || "-"}
                                </span>

                            </div>

                        </div>

                        {item.pessoa_encontrou && (

                            <div className="nome-pessoa">

                                Encontrado por{" "}

                                {item.pessoa_encontrou.username ? (

                                    <Link
                                        className="link-perfil"
                                        to={`/${item.pessoa_encontrou.username}`}
                                    >
                                        {item.pessoa_encontrou.nome}
                                    </Link>

                                ) : (

                                    <strong>
                                        {item.pessoa_encontrou.nome}
                                    </strong>

                                )}

                            </div>

                        )}

                        <div className="retirada-confirmacao-check">

                            <i className="bi bi-shield-check"></i>

                            <span>
                                Confira os dados acima antes de
                                confirmar. Após a confirmação, a
                                retirada será registrada no banco
                                de dados.
                            </span>

                        </div>

                        <div className="retirada-confirmar">
                            <div className="select-group">
                                <label htmlFor="pessoa_retirou_id">
                                    Adicione o usuário que irá retirar o item
                                </label>

                                <select
                                    name="pessoa_retirou_id"
                                    id="pessoa_retirou_id"
                                    value={pessoaRetirouId}
                                    onChange={(e) => setPessoaRetirouId(e.target.value)}
                                >
                                    <option value="">
                                        Selecione a pessoa que retirou o item
                                    </option>

                                    {Usuarios.map((usuario) => (
                                        <option
                                            key={usuario.id}
                                            value={usuario.id}
                                        >
                                            {usuario.nome}
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <button
                                type="button"
                                className="retirada-confirmar-btn"
                                onClick={confirmarRetirada}
                                disabled={retirando}
                            >

                                {retirando ? (

                                    <>
                                        <span className="retirada-button-spinner"></span>

                                        Registrando retirada...
                                    </>

                                ) : (

                                    <>
                                        <i className="bi bi-check-circle-fill"></i>

                                        Confirmar retirada
                                    </>

                                )}

                            </button>
                        </div>

                    </div>

                )}

            </div>

        </main>
    );
}
