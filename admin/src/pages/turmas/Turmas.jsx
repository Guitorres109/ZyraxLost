import { useEffect, useState } from "react";

import useToast from "../../hooks/useToast";
import { api } from "../../services/api";

import "../../style/Pages/Turmas.css";

/* =========================================================
   NORMALIZAR TEXTO
========================================================= */

function normalizarTexto(valor) {
    return String(valor ?? "")
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .trim()
        .toLowerCase();
}

/* =========================================================
   ID
========================================================= */

function getId(item) {
    return item?.id ?? item?._id ?? null;
}

/* =========================================================
   NOME DO USUÁRIO
========================================================= */

function getNomeUsuario(usuario) {
    if (typeof usuario === "string") {
        return usuario;
    }

    return (
        usuario?.nome ||
        usuario?.username ||
        usuario?.email ||
        usuario?.id ||
        usuario?._id ||
        "Usuário"
    );
}

/* =========================================================
   COMPONENTE
========================================================= */

export default function Turmas() {
    const [turmas, setTurmas] = useState([]);
    const [usuarios, setUsuarios] = useState([]);

    const [loading, setLoading] = useState(true);

    const [busca, setBusca] = useState("");

    const { addToast } = useToast();

    /* =====================================================
       CARREGAR TURMAS E USUÁRIOS
    ===================================================== */

    useEffect(() => {
        loadDados();
    }, []);

    async function loadDados() {
        try {
            setLoading(true);

            const [turmasData, usuariosData] =
                await Promise.all([
                    api("GET", "/turmas"),
                    api("GET", "/usuarios")
                ]);

            setTurmas(
                Array.isArray(turmasData)
                    ? turmasData
                    : []
            );

            setUsuarios(
                Array.isArray(usuariosData)
                    ? usuariosData
                    : []
            );

        } catch (err) {

            console.error(
                "Erro ao carregar turmas e usuários:",
                err
            );

            setTurmas([]);
            setUsuarios([]);

            addToast({
                type: "error",
                title: "Erro",
                message:
                    "Não foi possível carregar as turmas e usuários.",
            });

        } finally {

            setLoading(false);
        }
    }

    /* =====================================================
       ENCONTRAR DOCENTE DA TURMA
    ===================================================== */

    function encontrarDocente(turma) {
        const docente = turma?.docente;

        if (!docente) {
            return null;
        }

        /*
         * Caso a API já devolva o objeto do usuário.
         */

        if (typeof docente === "object") {
            const id = getId(docente);

            if (id !== null) {
                return (
                    usuarios.find(
                        (usuario) =>
                            String(getId(usuario)) ===
                            String(id)
                    ) ?? docente
                );
            }

            return docente;
        }

        /*
         * Caso turma.docente seja apenas o ID.
         */

        return (
            usuarios.find(
                (usuario) =>
                    String(getId(usuario)) ===
                    String(docente)
            ) ?? null
        );
    }

    /* =====================================================
       USUÁRIOS DA TURMA
    ===================================================== */

    function getUsuariosDaTurma(turma) {
        const turmaId = getId(turma);

        if (turmaId === null || turmaId === undefined) {
            return [];
        }

        return usuarios.filter((usuario) => {
            const usuarioTurma = usuario?.turma;

            if (!usuarioTurma) {
                return false;
            }

            // Caso usuario.turma seja um objeto:
            if (typeof usuarioTurma === "object") {
                const usuarioTurmaId =
                    usuarioTurma?.id ??
                    usuarioTurma?._id ??
                    null;

                return (
                    usuarioTurmaId !== null &&
                    String(usuarioTurmaId) === String(turmaId)
                );
            }

            // Caso usuario.turma seja diretamente o ID:
            return String(usuarioTurma) === String(turmaId);
        });
    }


    /* =====================================================
       BUSCA
    ===================================================== */

    const termoBusca =
        normalizarTexto(busca);

    const turmasFiltradas =
        turmas.filter((turma) => {

            if (!termoBusca) {
                return true;
            }

            const id = getId(turma);

            const nome =
                normalizarTexto(turma?.nome);

            const idNormalizado =
                normalizarTexto(id);

            const docente =
                encontrarDocente(turma);

            const nomeDocente =
                normalizarTexto(
                    getNomeUsuario(docente)
                );

            return (
                nome.includes(termoBusca) ||
                idNormalizado.includes(
                    termoBusca
                ) ||
                nomeDocente.includes(
                    termoBusca
                )
            );
        });

    /* =====================================================
       LISTA DE USUÁRIOS
    ===================================================== */

     /* =====================================================
         EXCLUIR
      ===================================================== */

      async function deleteTurma(id) {
        const res = api("DELETE", `/turmas/${id}`)

        return res;
    }
    
      async function handleDelete(id) {
        if (id === null || id === undefined) {
          addToast({
            type: "error",
            title: "Erro",
            message: "Este usuário não possui um ID válido para exclusão.",
          });
    
          return;
        }
    
        const confirmar = window.confirm(
          "Deseja realmente excluir esta Turma?"
        );
    
        if (!confirmar) {
          return;
        }
    
        try {
          await deleteTurma(id);
    
          addToast({
            type: "success",
            title: "Turma excluída",
            message: "A turma foi removida com sucesso.",
          });
    
          await loadDados()
        } catch (err) {
          console.error("Erro ao excluir turma:", err);
    
          addToast({
            type: "error",
            title: "Erro",
            message:
              err?.response?.data?.erro ||
              err?.response?.data?.message ||
              err?.message ||
              "Não foi possível excluir o usuário.",
          });
        }
      }

    function ListaUsuarios({ turma }) {

        const usuariosDaTurma =
            getUsuariosDaTurma(turma);

        if (usuariosDaTurma.length === 0) {

            return (
                <div className="turma-empty-users">

                    <i className="bi bi-person-x"></i>

                    <span>
                        Nenhum usuário cadastrado
                        nesta turma.
                    </span>

                </div>
            );
        }

        return (
            <div className="turma-users-list">

                {usuariosDaTurma.sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR")).map(
                    (usuario, index) => {

                        const id =
                            getId(usuario);

                        const nome =
                            getNomeUsuario(
                                usuario
                            );

                        const email =
                            typeof usuario ===
                            "object"
                                ? usuario?.email
                                : null;

                        const key =
                            id ??
                            email ??
                            nome ??
                            `usuario-${index}`;

                        return (
                            <div
                                className="turma-user"
                                key={key}
                            >

                                <div className="turma-user-avatar">

                                    <i className="bi bi-person-fill"></i>

                                </div>

                                <div className="turma-user-info">

                                    <strong>
                                        {nome}
                                    </strong>

                                    {email && (
                                        <span>
                                            {email}
                                        </span>
                                    )}

                                </div>

                                {id !== null &&
                                    id !== undefined && (

                                    <span className="turma-user-id">
                                        #{id}
                                    </span>

                                )}

                            </div>
                        );
                    }
                )}

            </div>
        );
    }

    /* =====================================================
       CARD DA TURMA
    ===================================================== */

    function TurmaCard({ turma }) {

        const id = getId(turma);

        const docente =
            encontrarDocente(turma);

        const usuariosDaTurma =
            getUsuariosDaTurma(turma);

        return (
            <section className="turma-card">

                {/* =========================================
                   HEADER
                ========================================= */}

                <div className="turma-card-header">

                    <div className="turma-title">

                        <div className="turma-icon">

                            <i className="bi bi-mortarboard-fill"></i>

                        </div>

                        <div>

                            <h2>
                                {turma?.nome ||
                                    "Turma sem nome"}
                            </h2>

                            <span>
                                Docente: {turma.docentes}
                            </span>

                        </div>

                    </div>

                    <div className="turma-actions">
                        <div className="turma-count">
                            <i className="bi bi-people-fill"></i>
                            <span>
                                {usuariosDaTurma.length}
                            </span>
                        </div>
                        <button onClick={() => handleDelete(turma.id) } className="turma-delete"><i class="bi bi-trash3-fill"></i></button>
                    </div>


                </div>

                {/* =========================================
                   USUÁRIOS
                ========================================= */}

                <div className="turma-card-body">

                    <div className="turma-users-header">

                        <div>

                            <i className="bi bi-people"></i>

                            <strong>
                                Usuários da turma
                            </strong>

                        </div>

                        <span>

                            {usuariosDaTurma.length}{" "}

                            {usuariosDaTurma.length === 1
                                ? "usuário"
                                : "usuários"}

                        </span>

                    </div>

                    <ListaUsuarios
                        turma={turma}
                    />

                </div>

            </section>
        );
    }

    /* =====================================================
       RENDER
    ===================================================== */

    return (
        <div className="turmas-page">

            {/* =================================================
                BUSCA
            ================================================= */}

            <div className="turmas-search">

                <i className="bi bi-search"></i>

                <input
                    type="search"
                    value={busca}
                    onChange={(e) =>
                        setBusca(
                            e.target.value
                        )
                    }
                    placeholder="Buscar turma..."
                    aria-label="Buscar turma"
                />

            </div>

            {/* =================================================
                CONTEÚDO
            ================================================= */}

            <main className="turmas-content">

                {loading ? (

                    <div className="turmas-loading">

                        <div className="loading-spinner"></div>

                        <span>
                            Carregando turmas...
                        </span>

                    </div>

                ) : turmasFiltradas.length > 0 ? (

                    <div className="turmas-grid">

                        {turmasFiltradas.map(
                            (turma, index) => (

                                <TurmaCard
                                    key={
                                        getId(turma) ??
                                        `turma-${index}`
                                    }
                                    turma={turma}
                                />

                            )
                        )}

                    </div>

                ) : (

                    <div className="turmas-empty">

                        <i className="bi bi-mortarboard"></i>

                        <strong>

                            {busca
                                ? "Nenhuma turma encontrada"
                                : "Nenhuma turma cadastrada"}

                        </strong>

                        <span>

                            {busca
                                ? "Tente alterar os termos da busca."
                                : "Não existem turmas disponíveis no momento."}

                        </span>

                    </div>

                )}

            </main>

        </div>
    );
}
