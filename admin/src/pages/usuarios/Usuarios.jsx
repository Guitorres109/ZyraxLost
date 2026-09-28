import { useEffect, useState } from "react";

import useToast from "../../hooks/useToast";

import {
  getUsuarios,
  deleteUsuario,
  createUsuario,
  updateUsuario,
} from "../../services/usuariosService";

import Modal from "../../components/ui/Modal";

import "../../style/Pages/Usuarios.css";

const initialForm = {
  id: null,
  nome: "",
  email: "",
  perfil: "Usuario",
  senha: "",
  ativo: 1,
};

function Usuarios() {
  const [usuarios, setUsuarios] = useState([]);
  const [openModal, setOpenModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [loadingUsuarios, setLoadingUsuarios] = useState(true);
  const [busca, setBusca] = useState("");

  const [form, setForm] = useState(initialForm);

  const { addToast } = useToast();

  /* =====================================================
       CARREGAR USUÁRIOS
    ===================================================== */

  useEffect(() => {
    load();
  }, []);

  async function load() {
    try {
      setLoadingUsuarios(true);

      const data = await getUsuarios();

      setUsuarios(Array.isArray(data) ? data : []);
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

  /* =====================================================
       NOVO USUÁRIO
    ===================================================== */

  function novoUsuario() {
    setForm({
      ...initialForm,
    });

    setOpenModal(true);
  }

  /* =====================================================
       EDITAR USUÁRIO
    ===================================================== */

  function editarUsuario(usuario) {
    setForm({
      id: usuario.id,

      nome: usuario.nome || "",

      email: usuario.email || "",

      senha: "",

      perfil: usuario.perfil || "Usuario",

      ativo: Number(usuario.ativo) === 1 ? 1 : 0,
    });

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

    setForm({
      ...initialForm,
    });
  }

  /* =====================================================
       ALTERAR FORMULÁRIO
    ===================================================== */

  function handleChange(e) {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,

      [name]: name === "ativo" ? Number(value) : value,
    }));
  }

  /* =====================================================
       SALVAR USUÁRIO
    ===================================================== */

  async function handleSubmit(e) {
    e.preventDefault();

    if (loading) {
      return;
    }

    const nome = form.nome.trim();
    const email = form.email.trim();
    const senha = form.senha.trim();

    if (!nome || !email) {
      addToast({
        type: "error",
        title: "Atenção",
        message: "Preencha nome e email.",
      });

      return;
    }

    if (!form.id && !senha) {
      addToast({
        type: "error",
        title: "Atenção",
        message: "A senha é obrigatória para criar um usuário.",
      });

      return;
    }

    setLoading(true);

    try {
      const payload = {
        nome,
        email,
        perfil: form.perfil,
        ativo: form.ativo,
      };

      /*
       * Ao editar, a senha só é enviada
       * caso tenha sido preenchida.
       */

      if (senha) {
        payload.senha = senha;
      }

      /* EDITAR */

      if (form.id) {
        await updateUsuario(form.id, payload);

        addToast({
          type: "success",
          title: "Usuário atualizado",
          message: "As informações foram atualizadas com sucesso.",
        });
      } else {
        /* CRIAR */
        await createUsuario({
          ...payload,
          senha,
        });

        addToast({
          type: "success",
          title: "Usuário criado",
          message: "O novo usuário foi criado com sucesso.",
        });
      }

      fecharModal();

      await load();
    } catch (err) {
      console.error("Erro ao salvar usuário:", err);

      addToast({
        type: "error",
        title: "Erro",
        message:
          err?.response?.data?.erro ||
          err?.message ||
          "Não foi possível salvar o usuário.",
      });
    } finally {
      setLoading(false);
    }
  }

  /* =====================================================
       EXCLUIR
    ===================================================== */

  async function handleDelete(id) {
    const confirmar = window.confirm("Deseja realmente excluir este usuário?");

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
          err?.message ||
          "Não foi possível excluir o usuário.",
      });
    }
  }

  /* =====================================================
       FILTRO
    ===================================================== */

  const usuariosFiltrados = usuarios.filter((usuario) => {
    const termo = busca.trim().toLowerCase();

    if (!termo) {
      return true;
    }

    return (
        String(usuario.id ?? "").toLowerCase().includes(termo) ||
        String(usuario.nome ?? "").toLowerCase().includes(termo) ||
        String(usuario.email ?? "").toLowerCase().includes(termo) ||
        String(usuario.perfil ?? "").toLowerCase().includes(termo)
    );
  });

  /* =====================================================
       BADGE DE STATUS
    ===================================================== */

  function StatusBadge({ ativo }) {
    const ativoBoolean = Number(ativo) === 1;

    return (
      <span className={`status-badge ${ativoBoolean ? "ativo" : "inativo"}`}>
        {ativoBoolean ? "Ativo" : "Inativo"}
      </span>
    );
  }

  /* =====================================================
       BADGE DE PERFIL
    ===================================================== */

  function PerfilBadge({ perfil }) {
    const classe = perfil
      ?.toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/\s+/g, "");

    return <span className={`badge ${classe}`}>{perfil}</span>;
  }

  const usuariosOrdenados = [...usuariosFiltrados].sort((a, b) => {
    const ordemPerfil = {
      Administrador: 1,
      Secretaria: 2,
      Usuario: 3,
    };

    const perfilA = ordemPerfil[a.perfil] || 99;
    const perfilB = ordemPerfil[b.perfil] || 99;

    // 1º: ativos primeiro, inativos todos no final
    if (Number(a.ativo) !== Number(b.ativo)) {
      return Number(b.ativo) - Number(a.ativo);
    }

    // 2º: entre os ativos/inativos, Administrador → Secretaria → Usuario
    return perfilA - perfilB;
  });

  /* =====================================================
       RENDER
    ===================================================== */

  return (
    <div className="usuarios-page">
      {/* =================================================
                HEADER
            ================================================= */}

      <header className="usuarios-header">
        <div className="usuarios-header-actions">
          <div className="usuarios-search">
            <i className="bi bi-search"></i>

            <input
              type="search"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              placeholder="Buscar usuário..."
              aria-label="Buscar usuário"
            />
          </div>

          <button type="button" className="btn-primary" onClick={novoUsuario}>
            <i className="bi bi-person-plus-fill"></i>

            <span>Novo Usuário</span>
          </button>
        </div>
      </header>

      {/* =================================================
                CARD / TABELA
            ================================================= */}

      <div className="usuarios-card">
        <div className="usuarios-table-wrapper">
          <table>
            <thead>
              <tr>
                <th>#</th>

                <th>Nome</th>

                <th>Email</th>

                <th>Perfil</th>

                <th>Status</th>

                <th>Ações</th>
              </tr>
            </thead>

            <tbody>
              {/* CARREGANDO */}

              {loadingUsuarios ? (
                <tr>
                  <td colSpan="6" className="usuarios-loading">
                    <div className="loading-spinner"></div>
                    <span>Carregando usuários...</span>
                  </td>
                </tr>
              ) : usuariosFiltrados.length > 0 ? (
                usuariosOrdenados.map((usuario) => (
                  <tr
                    key={usuario.id}
                    className={
                      Number(usuario.ativo) === 0 ? "usuario-inativo" : ""
                    }
                  >
                    <td>
                      <span className="td-value user-id">{usuario.id}</span>
                    </td>

                    <td>
                      <span className="td-value">{usuario.nome}</span>
                    </td>

                    <td>
                      <span className="td-value">{usuario.email}</span>
                    </td>

                    <td>
                      <PerfilBadge perfil={usuario.perfil} />
                    </td>

                    <td>
                      <StatusBadge ativo={usuario.ativo} />
                    </td>

                    <td>
                      <div className="buttons-users">
                        <button
                          type="button"
                          className="btn-edit-users"
                          onClick={() => editarUsuario(usuario)}
                          title="Editar usuário"
                          aria-label={`Editar ${usuario.nome}`}
                        >
                          <i className="bi bi-pencil-fill"></i>
                        </button>

                        <button
                          type="button"
                          className="btn-delete-users"
                          onClick={() => handleDelete(usuario.id)}
                          title="Excluir usuário"
                          aria-label={`Excluir ${usuario.nome}`}
                        >
                          <i className="bi bi-trash3-fill"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="6">
                    <div className="usuarios-empty">
                      <i className="bi bi-people"></i>

                      <strong>Nenhum usuário encontrado</strong>

                      <span>
                        {busca
                          ? "Tente alterar os termos da busca."
                          : "Ainda não existem usuários cadastrados."}
                      </span>
                    </div>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* =================================================
                MODAL
            ================================================= */}

      <Modal
        open={openModal}
        title={form.id ? "Editar Usuário" : "Novo Usuário"}
        onClose={fecharModal}
        onSubmit={handleSubmit}
        submitText={form.id ? "Atualizar usuário" : "Criar usuário"}
        loading={loading}
      >
        <div className="form-group">
          <label htmlFor="usuario-nome">Nome</label>

          <input
            id="usuario-nome"
            type="text"
            name="nome"
            value={form.nome}
            onChange={handleChange}
            placeholder="Nome completo"
            autoComplete="name"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="usuario-email">Email</label>

          <input
            id="usuario-email"
            type="email"
            name="email"
            value={form.email}
            onChange={handleChange}
            placeholder="usuario@email.com"
            autoComplete="email"
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="usuario-senha">Senha</label>

          <input
            id="usuario-senha"
            type="password"
            name="senha"
            value={form.senha}
            onChange={handleChange}
            placeholder={
              form.id ? "Deixe vazio para manter a atual" : "Digite uma senha"
            }
            autoComplete={form.id ? "new-password" : "new-password"}
            required={!form.id}
          />
        </div>

        <div className="form-group">
          <label htmlFor="usuario-perfil">Perfil</label>

          <select
            id="usuario-perfil"
            name="perfil"
            value={form.perfil}
            onChange={handleChange}
          >
            <option value="Usuario">Usuário</option>

            <option value="Administrador">Administrador</option>

            <option value="Secretaria">Secretaria</option>
          </select>
        </div>

        {form.id && (
          <div className="form-group">
            <label htmlFor="usuario-ativo">Status</label>

            <select
              id="usuario-ativo"
              name="ativo"
              value={form.ativo}
              onChange={handleChange}
            >
              <option value={1}>Ativo</option>

              <option value={0}>Inativo</option>
            </select>
          </div>
        )}
      </Modal>
    </div>
  );
}

export default Usuarios;