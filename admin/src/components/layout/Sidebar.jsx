import { NavLink } from "react-router-dom";
import { useEffect, useState } from "react";
import "../../style/layout/Sidebar.css";
import { getPerfil, getUsuario, logout } from "../../services/authService";

function Sidebar() {
  const [perfil, setPerfil] = useState("");
  const [usuario, setUsuario] = useState(null);
  const [open, setOpen] = useState(false);
  console.log(usuario)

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
          <img src="/Zyrax-Lost-Logo-2.png" alt="" />
        </div>
        <nav onClick={() => window.innerWidth <= 768 && setOpen(false)}>
          <NavLink to="/" end>
            <i className="bi bi-graph-up-arrow"></i> Dashboard
          </NavLink>

          {(perfil === "Administrador") && (
            <>
              <div className="sidebar-section-title"><i class="bi bi-gear-fill"></i> Gerenciamento</div>
              <NavLink to="/retirada"><i class="bi bi-shield-fill-check"></i> Retirada de Itens</NavLink>                       
              <NavLink to="/locais-retirada"><i class="bi bi-geo-fill"></i> Locais para Retirada</NavLink>                       
            </>
          )}
          
          <div className="sidebar-section-title"><i class="bi bi-archive-fill"></i> Itens</div>

          {(perfil === "Administrador") && (
            <NavLink to="/itens-perdidos"><i class="bi bi-box-seam"></i> Itens Perdidos</NavLink>
          )}
          {(perfil === "Administrador") && (
            <NavLink to="/itens-encontrados"><i class="bi bi-box-seam-fill"></i> Itens Encontrados</NavLink>
          )}


          <div className="sidebar-section-title"><i class="bi bi-info-circle-fill"></i> Informações</div>

          {(perfil === "Administrador") && (<>
            <NavLink to="/similaridades"><i class="bi bi-stars"></i> Similaridades</NavLink>
            <NavLink to="/turmas"><i class="bi bi-people-fill"></i>Turmas</NavLink>            
              <NavLink to="/locais"><i class="bi bi-geo-alt-fill"></i>Locais</NavLink> 
          </>)}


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