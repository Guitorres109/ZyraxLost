import { useEffect, useState } from "react";
import { API_URL } from "../../services/api";

import useToast from "../../hooks/useToast";

import {
  getUsuarios,
  deleteUsuario,
  updateUsuarioPerfil,
  updateUsuarioTurma,
  getTurmas,
} from "../../services/usuariosService";

import Modal from "../../components/ui/Modal";

import "../../style/Pages/Usuarios.css";

const initialFormPerfil = {
  id: null,
  perfil: "",
  ativo: 1,
};

const initialFormEdit = {
  id: null,
  turma: "",
};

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
   NORMALIZAR PERFIL
========================================================= */

function normalizarPerfil(perfil) {
  return normalizarTexto(perfil);
}

/* =========================================================
   VERIFICAR ADMINISTRADOR
========================================================= */

function isAdministrador(usuario) {
  const perfil = normalizarPerfil(usuario?.perfil);

  return perfil === "administrador";
}

/* =========================================================
   VERIFICAR USUÁRIO COMUM
========================================================= */

function isUsuario(usuario) {
  return !isAdministrador(usuario);
}

/* =========================================================
   STATUS
========================================================= */

function isAtivo(valor) {
  return (
    valor === true ||
    valor === 1 ||
    valor === "1" ||
    valor === "true"
  );
}

/* =========================================================
   ID DO USUÁRIO
========================================================= */

function getUsuarioId(usuario) {
  return usuario?.id ?? usuario?._id ?? null;
}

/* =========================================================
   COMPONENTE
========================================================= */

function Usuarios() {
  const [usuarios, setUsuarios] = useState([]);
  const [turmas, setTurmas] = useState([])

  const [openModal, setOpenModal] = useState(false);

  const [loading, setLoading] = useState(false);

  const [loadingUsuarios, setLoadingUsuarios] = useState(true);

  const [busca, setBusca] = useState("");
  const [editandoTurma, setEditandoTurma] = useState("")

  const [formPerfil, setFormPerfil] = useState(initialFormPerfil);

  const [formEdit, setFormEdit] = useState(initialFormEdit);

  const [usuarioLogado, setUsuarioLogado] = useState(null);


  const { addToast } = useToast();

  /* =====================================================
     CARREGAR USUÁRIOS
  ===================================================== */

  useEffect(() => {
    load();
    carregarUsuarioLogado()
  }, []);

  async function load() {
    try {
      setLoadingUsuarios(true);

      const data = await getUsuarios();
      const turmasData = await getTurmas()

      setUsuarios(Array.isArray(data) ? data : []);
      setTurmas(Array.isArray(turmasData) ? turmasData : [])
    } catch (err) {
      console.error("Erro ao carregar usuários:", err);

      setUsuarios([]);

      addToast({
        type: "error",
        title: "Erro",
        message: "Não foi possível carregar os usuários.",
      });
    } finally {
      setLoadingUsuarios(false);
    }
  }

  let ativo = true;
  async function carregarUsuarioLogado() {
              try {
                  const response = await fetch(
                      `${API_URL}/auth/me`,
                      {
                          method: "GET",
                          credentials: "include",
                      }
                  );
  
                  if (!response.ok) {
                      if (ativo) {
                          setUsuarioLogado(null);
                      }
  
                      return;
                  }
  
                  const data = await response.json();
  
                  if (ativo) {
                      setUsuarioLogado(data);
                  }
              } catch (error) {
                  console.error(
                      "Erro ao carregar usuário logado:",
                      error
                  );
  
                  if (ativo) {
                      setUsuarioLogado(null);
                  }
              }
          }
  
  /* =====================================================
     NOVO USUÁRIO
  ===================================================== */

  function novoUsuario() {
    setEditandoTurmaTurma(false);

    setFormPerfil({
      ...initialFormPerfil,
    });

    setFormEdit({
      ...initialFormEdit,
    });

    setOpenModal(true);
  }

  /* =====================================================
     EDITAR USUÁRIO
  ===================================================== */

  function editarUsuario(usuario) {
    const id = getUsuarioId(usuario);

    if (id === null || id === undefined) {
      addToast({
        type: "error",
        title: "Erro",
        message: "Este usuário não possui um ID válido.",
      });

      return;
    }

    setFormEdit({
      id,
      turma: usuario.turma?.id ?? usuario.turma?._id ?? "",
    });

    // MUITO IMPORTANTE
    setEditandoTurma(true);

    setOpenModal(true);
  }

  function editarPerfilUsuario(usuario) {
    const id = getUsuarioId(usuario);

    if (id === null || id === undefined) {
      addToast({
        type: "error",
        title: "Erro",
        message: "Este usuário não possui um ID válido.",
      });

      return;
    }

    const perfil = normalizarPerfil(usuario.perfil);

    setFormPerfil({
      id,
      perfil:
        perfil === "administrador"
          ? "Administrador"
          : perfil === "usuario"
          ? "Usuário"
          : "",
      ativo: isAtivo(usuario.ativo) ? 1 : 0,
    });

    setEditandoTurma(false);
    setOpenModal(true);
  }

  /* =====================================================
     FECHAR MODAL
  ===================================================== */

  function fecharModal() {
    if (loading) {
      return;
    }

    setOpenModal(false);

    setFormPerfil({
      ...initialFormPerfil,
    });

    setFormEdit({
      ...initialFormEdit,
    });
  }

  /* =====================================================
     ALTERAR FORMULÁRIO
  ===================================================== */

  function handleChangePerfil(e) {
    setFormPerfil((prev) => ({
      ...prev,
      perfil: e.target.value,
    }));
  }

  function handleChangeEdit(e) {
    const { name, value } = e.target;

    setFormEdit((prev) => ({
      ...prev,
      [name]: value,
    }));
  }

  /* =====================================================
     SALVAR USUÁRIO
  ===================================================== */

  async function handleEdit(e) {
    e.preventDefault();

    if (loading) {
      return;
    }

    if (!formEdit.id) {
      addToast({
        type: "error",
        title: "Erro",
        message: "Usuário inválido para edição.",
      });

      return;
    }

    if (!formEdit.turma) {
      addToast({
        type: "error",
        title: "Atenção",
        message: "Selecione uma turma.",
      });

      return;
    }

    setLoading(true);

    try {
      await updateUsuarioTurma(
        formEdit.id,
        formEdit.turma
      );

      addToast({
        type: "success",
        title: "Turma atualizada",
        message: "A turma do usuário foi atualizada com sucesso.",
      });

      setOpenModal(false);

      setFormEdit({
        ...initialFormEdit,
      });

      await load();

    } catch (err) {
      console.error("Erro ao atualizar turma:", err);

      addToast({
        type: "error",
        title: "Erro",
        message:
          err?.response?.data?.erro ||
          err?.response?.data?.message ||
          err?.message ||
          "Não foi possível atualizar a turma.",
      });

    } finally {
      setLoading(false);
    }
  }

  async function handleEditPerfil(e) {
    e.preventDefault();

    if (loading) return;

    if (!formPerfil.id) {
      addToast({
        type: "error",
        title: "Erro",
        message: "Usuário inválido para edição.",
      });

      return;
    }

    if (!formPerfil.perfil) {
      addToast({
        type: "error",
        title: "Atenção",
        message: "Selecione um perfil de acesso.",
      });

      return;
    }

    setLoading(true);

    try {
      await updateUsuarioPerfil(formPerfil.id, {
        perfil: formPerfil.perfil,
        ativo: formPerfil.ativo,
      });

      addToast({
        type: "success",
        title: "Usuário atualizado",
        message: formPerfil.ativo === 0
          ? "O usuário foi banido com sucesso."
          : "O perfil de acesso foi atualizado com sucesso.",
      });

      setOpenModal(false);

      setFormPerfil({
        ...initialFormPerfil,
      });

      await load();

    } catch (err) {
      console.error("Erro ao atualizar usuário:", err);

      addToast({
        type: "error",
        title: "Erro",
        message:
          err?.response?.data?.erro ||
          err?.response?.data?.message ||
          "Não foi possível atualizar o usuário.",
      });

    } finally {
      setLoading(false);
    }
  }

  /* =====================================================
     EXCLUIR
  ===================================================== */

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
      "Deseja realmente excluir este usuário?"
    );

    if (!confirmar) {
      return;
    }

    try {
      await deleteUsuario(id);

      addToast({
        type: "success",
        title: "Usuário excluído",
        message: "O usuário foi removido com sucesso.",
      });

      await load();
    } catch (err) {
      console.error("Erro ao excluir usuário:", err);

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

  /* =====================================================
     BUSCA
  ===================================================== */

  const termoBusca = normalizarTexto(busca);

  function filtrarUsuarios(lista) {
    if (!termoBusca) {
      return lista;
    }

    return lista.filter((usuario) => {
      return (
        normalizarTexto(
          usuario.id ?? usuario._id ?? ""
        ).includes(termoBusca) ||

        normalizarTexto(
          usuario.nome
        ).includes(termoBusca) ||

        normalizarTexto(
          usuario.email
        ).includes(termoBusca) ||

        normalizarTexto(
          usuario.username
        ).includes(termoBusca) ||

        normalizarTexto(
          usuario.perfil
        ).includes(termoBusca) ||

        normalizarTexto(
          usuario.turma
        ).includes(termoBusca)
      );
    });
  }

  /* =====================================================
     SEPARAR ADMINISTRADORES E USUÁRIOS
  ===================================================== */

  const administradores = filtrarUsuarios(
    usuarios.filter(isAdministrador)
  );

  const usuariosComuns = filtrarUsuarios(
    usuarios.filter(isUsuario)
  );

  /* =====================================================
     ORDENAÇÃO
  ===================================================== */

  function ordenarUsuarios(lista) {
    return [...lista].sort((a, b) => {
      const ativoA = isAtivo(a.ativo);
      const ativoB = isAtivo(b.ativo);

      /*
       * Ativos primeiro.
       */

      if (ativoA !== ativoB) {
        return Number(ativoB) - Number(ativoA);
      }

      /*
       * Depois, ordem alfabética.
       */

      return String(a.nome ?? "").localeCompare(
        String(b.nome ?? ""),
        "pt-BR",
        {
          sensitivity: "base",
        }
      );
    });
  }

  const administradoresOrdenados =
    ordenarUsuarios(administradores);

  const usuariosOrdenados =
    ordenarUsuarios(usuariosComuns);

  /* =====================================================
     BADGE DE STATUS
  ===================================================== */

  function StatusBadge({ ativo }) {
    const ativoBoolean = isAtivo(ativo);

    return (
      <span
        className={`status-badge ${
          ativoBoolean ? "ativo" : "inativo"
        }`}
      >
        {ativoBoolean ? "Ativo" : "Inativo"}
      </span>
    );
  }

  /* =====================================================
     BADGE DE PERFIL
  ===================================================== */

  function PerfilBadge({ perfil }) {
    const perfilExibicao = perfil || "Usuário";

    const classe = normalizarPerfil(perfilExibicao)
      .replace(/\s+/g, "");

    return (
      <span className={`badge ${classe}`}>
        {perfilExibicao}
      </span>
    );
  }

  /* =====================================================
     TABELA
  ===================================================== */

  function TabelaUsuarios({
    lista,
    titulo,
    icone,
    vazio,
  }) {
    return (
      <section className="usuarios-section">
        <div className="usuarios-section-header">
          <div className="usuarios-section-title">
            <i className={`bi ${icone}`}></i>

            <h2>{titulo}</h2>

            <span className="usuarios-section-count">
              {lista.length}
            </span>
          </div>
        </div>

        <div className="usuarios-card">
          <div className="usuarios-table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Nome</th>
                  <th>Email</th>
                  <th>Perfil</th>
                  <th>Turma</th>
                  <th>Status</th>
                  <th>Ações</th>
                </tr>
              </thead>

              <tbody>
                {loadingUsuarios ? (
                  <tr>
                    <td
                      colSpan="6"
                      className="usuarios-loading"
                    >
                      <div className="loading-spinner"></div>

                      <span>
                        Carregando usuários...
                      </span>
                    </td>
                  </tr>
                ) : lista.length > 0 ? (
                  lista.map((usuario, index) => {
                    const id = getUsuarioId(usuario);

                    /*
                     * Como alguns objetos da API não possuem ID,
                     * usamos uma chave de fallback apenas para o React.
                     *
                     * Isso NÃO significa que esse valor possa ser
                     * usado para editar/excluir no backend.
                     */

                    const rowKey =
                      id ??
                      usuario.username ??
                      usuario.email ??
                      `usuario-${index}`;

                    const possuiId =
                      id !== null &&
                      id !== undefined;

                    return (
                      <tr
                        key={rowKey}
                        className={
                          !isAtivo(usuario.ativo)
                            ? "usuario-inativo"
                            : ""
                        }
                      >
                        {/* ID */}

                        <td>
                          <span className="td-value user-id">
                            {id ?? "-"}
                          </span>
                        </td>

                        {/* NOME */}

                        <td>
                          <span className="td-value">
                            {usuario.nome || "-"}
                          </span>
                        </td>

                        {/* EMAIL */}

                        <td>
                          <span className="td-value">
                            {usuario.email || "-"}
                          </span>
                        </td>

                        {/* PERFIL */}

                        <td>
                          <PerfilBadge
                            perfil={usuario.perfil}
                          />
                        </td>

                        <td>
                          <span className="td-value">
                            {usuario.turma.nome || "-"}
                          </span>
                        </td>

                        {/* STATUS */}

                        <td>
                          <StatusBadge
                            ativo={usuario.ativo}
                          />
                        </td>

                        {/* AÇÕES */}

                        <td>
                          <div className="buttons-users">
                              <button
                                type="button"
                                className="btn-edit-users"
                                onClick={() =>
                                  editarPerfilUsuario(usuario)
                                }
                                title={
                                  possuiId
                                    ? "Editar perfil de Acesso do usuário"
                                    : "Usuário sem ID"
                                }
                                aria-label={`Editar ${
                                  usuario.nome || "usuário"
                                }`}
                                disabled={!possuiId}
                              >
                              <i className="bi bi-person-fill-gear"></i>
                              </button>

                              <button
                                type="button"
                                className="btn-edit-users"
                                onClick={() =>
                                  editarUsuario(usuario)
                                }
                                title={
                                  possuiId
                                    ? "Editar turma do usuário"
                                    : "Usuário sem ID"
                                }
                                aria-label={`Editar ${
                                  usuario.nome || "usuário"
                                }`}
                                disabled={!possuiId}
                              >
                                <i className="bi bi-people-fill"></i>
                              </button>

                            <button
                              type="button"
                              className="btn-delete-users"
                              onClick={() =>
                                handleDelete(id)
                              }
                              title={
                                possuiId
                                  ? "Excluir usuário"
                                  : "Usuário sem ID"
                              }
                              aria-label={`Excluir ${
                                usuario.nome || "usuário"
                              }`}
                              disabled={!possuiId}
                            >
                              <i className="bi bi-trash3-fill"></i>
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan="6">
                      <div className="usuarios-empty">
                        <i
                          className={`bi ${icone}`}
                        ></i>

                        <strong>
                          {vazio}
                        </strong>

                        <span>
                          {busca
                            ? "Tente alterar os termos da busca."
                            : "Não existem registros nesta categoria."}
                        </span>
                      </div>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </section>
    );
  }

  /* =====================================================
     RENDER
  ===================================================== */

  return (
    <div className="usuarios-page">
      {/* =================================================
          HEADER
      ================================================= */}

      <header className="usuarios-header">
        <div className="usuarios-search">
          <i className="bi bi-search"></i>

          <input
            type="search"
            value={busca}
            onChange={(e) =>
              setBusca(e.target.value)
            }
            placeholder="Buscar usuário..."
            aria-label="Buscar usuário"
          />
        </div>

        {/* <div className="usuarios-header-actions">
          <button
            type="button"
            className="btn-primary"
            onClick={novoUsuario}
          >
            <i className="bi bi-person-plus-fill"></i>

            <span>
              Novo Usuário
            </span>
          </button>
        </div> */}
      </header>

      {/* =================================================
          ADMINISTRADORES
      ================================================= */}

      <TabelaUsuarios
        lista={administradoresOrdenados}
        titulo="Administradores"
        icone="bi-shield-lock-fill"
        vazio="Nenhum administrador encontrado"
      />

      {/* =================================================
          USUÁRIOS
      ================================================= */}

      <TabelaUsuarios
        lista={usuariosOrdenados}
        titulo="Usuários"
        icone="bi-people-fill"
        vazio="Nenhum usuário encontrado"
      />

      {/* =================================================
          MODAL
      ================================================= */}

      <Modal
        open={openModal}
        title={editandoTurma ? "Editar turma do usuário" : "Editar perfil de acesso do usuário"}
        onClose={fecharModal}
        onSubmit={editandoTurma ? handleEdit : handleEditPerfil}
        submitText={editandoTurma ? "Atualizar turma" : "Atualizar Perfil"}
        loading={loading}
      >
        {!editandoTurma && (
          <>
            <div className="form-group">
              <label htmlFor="usuario-perfil">
                Perfil de acesso
              </label>

              <select
                id="usuario-perfil"
                name="perfil"
                value={formPerfil.perfil}
                onChange={handleChangePerfil}
                required
              >
                <option value="">
                  Selecione um perfil de acesso
                </option>

                <option value="Usuário">
                  Usuário
                </option>

                <option value="Administrador">
                  Administrador
                </option>
              </select>
            </div>

            <div className="form-group">
              <button
                type="button"
                className="btn-banir-usuario"
                disabled={loading || formPerfil.ativo === 0}
                onClick={() => {
                  const confirmar = window.confirm(
                    "Deseja realmente banir este usuário?"
                  );

                  if (confirmar) {
                    setFormPerfil((prev) => ({
                      ...prev,
                      ativo: 0,
                    }));
                  }
                }}
              >
                <i className="bi bi-person-fill-slash"></i>

                {formPerfil.ativo === 0
                  ? "Usuário marcado como banido"
                  : "Banir usuário"}
              </button>
            </div>
          </>
        )}

        {editandoTurma && (
          <div className="form-group">
            <label htmlFor="usuario-turma">
              Turma
            </label>

            <select
              id="usuario-turma"
              name="turma"
              value={formEdit.turma}
              onChange={handleChangeEdit}
              required
            >
              <option value="">
                Selecione uma turma
              </option>

              {turmas.map((turma) => (
                <option
                  key={turma.id ?? turma._id}
                  value={turma.id ?? turma._id}
                >
                  {turma.nome}
                </option>
              ))}
            </select>
          </div>
        )}
      </Modal>
    </div>
  );
}

export default Usuarios;
