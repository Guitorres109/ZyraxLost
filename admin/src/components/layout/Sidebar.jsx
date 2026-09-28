import { NavLink } from "react-router-dom";
import { useEffect, useState } from "react";
import "../../style/layout/Sidebar.css";
import { getPerfil, getUsuario, logout } from "../../services/authService";

function Sidebar() {
  const [perfil, setPerfil] = useState("");
  const [usuario, setUsuario] = useState(null);
  const [open, setOpen] = useState(false);

  useEffect(() => {
      async function carregarUsuario() {
          try {
              const data = await getUsuario();

              const usuarioData = data.usuario ?? data;

              setUsuario(usuarioData);
              setPerfil(usuarioData?.perfil ?? "");
          } catch (error) {
              console.error("Erro ao carregar usuário:", error);
              setUsuario(null);
              setPerfil("");
          }
      }

      carregarUsuario();
  }, []);

  return (
    <>
      <button
        className="menu-toggle"
        onClick={() => setOpen(!open)}
      >
        ☰
      </button>

      {open && (
        <div
          className="sidebar-overlay"
          onClick={() => setOpen(false)}
        />
      )}

      <aside className={open ? "open" : ""}>
        <div className="paroquia-brasao">
          <img src="/paróquia-brasao.png" alt="" />
        </div>
        <nav onClick={() => window.innerWidth <= 768 && setOpen(false)}>
          <NavLink to="/" end>
            <i className="bi bi-graph-up-arrow"></i> Dashboard
          </NavLink>

          <div className="sidebar-section-title"><i className="bi bi-globe"></i> Site</div>

          {(perfil === "Administrador" || perfil === "Usuario") && (
            <NavLink to="/noticias"><i className="bi bi-newspaper"></i> Notícias</NavLink>
          )}

          {(perfil === "Administrador" || perfil === "Secretaria") && (
            <NavLink to="/intencoes"><i className="bi bi-journal-text"></i> Intenções</NavLink>
          )}

          {(perfil === "Administrador" || perfil === "Usuario") && (
            <NavLink to="/pastorais"><i className="bi bi-people-fill"></i> Pastorais</NavLink>
          )}

          {(perfil === "Administrador" || perfil === "Secretaria") && (
            <>
              <div className="sidebar-section-title"><i className="bi bi-info-circle-fill"></i> Informações</div>
              <NavLink to="/sacramentos"><i className="bi bi-flask-florence-fill"></i> Sacramentos</NavLink>
              <NavLink to="/horarios"><i className="bi bi-alarm"></i> Horários</NavLink>
              <NavLink to="/presbiteros"><i className="bi bi-file-person"></i> Presbíteros</NavLink>
            </>
          )}

          {perfil === "Administrador" && (
            <>
              <div className="sidebar-section-title"><i className="bi bi-window-sidebar"></i>Sistema</div>
              <NavLink to="/usuarios"><i className="bi bi-person-circle"></i> Usuários</NavLink>
              <NavLink to="/painel-de-controle"><i className="bi bi-terminal-fill"></i> Painel de Controle</NavLink>
            </>
          )}
        </nav>

        <div className="nav-footer">
          <div className="user-card">
            <i className="bi bi-person-fill"></i>
            <div className="user-card-content">
              <h2>{usuario?.nome}</h2>
              <span>{usuario?.email}</span>
            </div>
          </div>
          <button onClick={logout}>
            <i className="bi bi-box-arrow-in-right"></i> 
            Sair
          </button>
        </div>
      </aside>
    </>
  );
}

export default Sidebar;