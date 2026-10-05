import { useState } from "react";
import "../../style/Pages/NovaTurma.css"
import { api } from "../../services/api";
import useToast from "../../hooks/useToast";
import { useNavigate } from "react-router-dom";



export default function NovaTurma() {
  const [nome, setNome] = useState("");
  const [docentes, setDocentes] = useState("");
  const [carregando, setCarregando] = useState(false);
  const [mensagem, setMensagem] = useState("");
  const { addToast } = useToast();
  const navigate = useNavigate();

  async function cadastrarTurma(e) {
        e.preventDefault();

        if (!nome.trim() || !docentes.trim()) {
            setMensagem("Preencha todos os campos.");
            return;
        }

        try {
            setCarregando(true);
            setMensagem("");

            await api("POST", "/turmas", {
                nome: nome.trim(),
                docentes: docentes.trim(),
            });


            addToast({
                type: "success",
                title: "Turma cadastrada",
                message: "Uma nova turma foi cadastrada com sucesso.",
            });

            navigate("/turmas");

        } catch (erro) {
            console.error(erro);

            addToast({
                type: "error",
                title: "Erro",
                message:
                erro?.response?.data?.erro ||
                erro?.response?.data?.message ||
                erro?.message ||
                "Não foi possível salvar o usuário.",
            });

        } finally {
            setCarregando(false);
        }
    }


  return (
    <main className="nova-turma-page">

            <section className="nova-turma-card">

                <div className="nova-turma-card-header">

                    <div className="nova-turma-icon">
                        <i className="bi bi-people-fill"></i>
                    </div>

                    <div>
                        <h2>Cadastrar turma</h2>

                        <span>
                            Informe os dados da nova turma
                        </span>
                    </div>

                </div>

                <form
                    className="nova-turma-form"
                    onSubmit={cadastrarTurma}
                >

                    <div className="nova-turma-field">

                        <label htmlFor="nome">
                            Nome da turma
                        </label>

                        <div className="nova-turma-input-wrapper">

                            <i className="bi bi-people-fill"></i>

                            <input
                                id="nome"
                                type="text"
                                value={nome}
                                onChange={(e) => setNome(e.target.value)}
                                placeholder="Ex.: DSI2 SESI"
                                disabled={carregando}
                            />

                        </div>

                        <span className="nova-turma-field-help">
                            Informe o nome utilizado para identificar a turma.
                        </span>

                    </div>

                    <div className="nova-turma-field">

                        <label htmlFor="docentes">
                            Docente responsável
                        </label>

                        <div className="nova-turma-input-wrapper">

                            <i className="bi bi-person-badge-fill"></i>

                            <input
                                id="docentes"
                                type="text"
                                value={docentes}
                                onChange={(e) => setDocentes(e.target.value)}
                                placeholder="Ex.: Eduardo Falabela"
                                disabled={carregando}
                            />

                        </div>

                        <span className="nova-turma-field-help">
                            Informe o nome do docente responsável pela turma.
                        </span>

                    </div>

                    {mensagem && (
                        <div
                            className={`nova-turma-message ${
                                erro
                                    ? "nova-turma-message-error"
                                    : "nova-turma-message-success"
                            }`}
                        >
                            <i
                                className={
                                    erro
                                        ? "fa-solid fa-circle-exclamation"
                                        : "fa-solid fa-circle-check"
                                }
                            />

                            <span>{mensagem}</span>
                        </div>
                    )}

                    <div className="nova-turma-actions">

                        <button
                            type="submit"
                            className="nova-turma-submit"
                            disabled={carregando}
                        >
                            {carregando ? (
                                <>
                                    <span className="nova-turma-spinner"></span>
                                    Cadastrando...
                                </>
                            ) : (
                                <>
                                    <i className="bi bi-plus-circle-fill"></i>
                                    Cadastrar turma
                                </>
                            )}
                        </button>

                    </div>

                </form>

            </section>

        </main>
  );
}
