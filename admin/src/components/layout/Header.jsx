import { useLocation, matchPath } from "react-router-dom";
import { useEffect, useState } from "react";
import "../../style/layout/Header.css";
import { getUsuario } from "../../services/authService";
import { Link } from "react-router-dom";
import ThemeToggle from "../ui/ThemeToggle";

function Header() {
    const [usuario, setUsuario] = useState(null);

    const { pathname } = useLocation();

    useEffect(() => {
        async function carregarUsuario() {
            try {
                const data = await getUsuario();
                // Se a API retorna { usuario: {...} }
                setUsuario(data.usuario ?? data);

            } catch (error) {
                console.error("Erro ao carregar usuário:", error);
                setUsuario(null);
            }
        }

        carregarUsuario();
    }, []);

    const h = new Date().getHours();

    const s =
        h < 12
            ? "Bom dia"
            : h < 18
                ? "Boa tarde"
                : "Boa noite";

    const nomeUsuario = usuario?.nome || "Usuário";

    const routes = [
        {
            path: "/",
            title: `${s}, ${nomeUsuario}!`,
            subtitle:
                "Bem-vindo ao sistema de gerenciamento da plataforma Zyrax Lost",
            btn_title: "Cadastrar Retirada",
            btn_href: "/retirada",
            btn_icon: "bi bi-shield-fill-check"
        },

        {
            path: "/usuarios",
            icon: "bi bi-person-circle",
            title: "Usuários",
            subtitle:
                "Gerencie os usuários e os níveis de acesso ao sistema.",
        },

        {
            path: "/retirada",
            icon: "bi bi-shield-fill-check",
            title: "Retirada",
            subtitle:
                "Leia o QR Code do item ou informe manualmente o token de retirada.",
            btn_title: "Visualizar similaridades",
            btn_href: "/similaridades",
            btn_icon: "bi bi-stars"
        },

        {
            path: "/itens-perdidos",
            icon: "bi bi-box-seam",
            title: "Itens Perdidos",
            subtitle:
                "Gerencie e visualize os itens perdidos pelos usuarios do sistema.",
        },

        {
            path: "/itens-encontrados",
            icon: "bi bi-box-seam-fill",
            title: "Itens Encontrados",
            subtitle:
                "Gerencie e visualize os itens encontrados pelos usuarios do sistema.",
        },

        {
            path: "/itens-devolvidos",
            icon: "bi bi-clock-fill",
            title: "Itens Devolvidos",
            subtitle:
                "Visualize o histórico de itens devolvidos.",
        },

        {
            path: "/similaridades",
            icon: "bi bi-stars",
            title: "Similaridades",
            subtitle:
                "Confira os itens perdidos e encontrados que possuem características semelhantes.",
        },

        {
            path: "/turmas",
            title: "Turmas",
            icon: "bi bi-people-fill",
            subtitle:
                "Gerencie as turmas e visualize os usuários vinculados a cada uma.",
            btn_title: "Nova Turma",
            btn_href: "/turmas/cadastrar"
        },

        {
            path: "/turmas/cadastrar",
            icon: "bi bi-plus-circle-fill",
            title: "Cadastrar nova Turma",
            subtitle:
                "Cadastre uma nova turma e defina o docente responsável.",
        },
        
        {
            path: "/locais",
            icon: "bi bi-geo-alt-fill",
            title: "Locais",
            subtitle:
                "Visualize o mapa da escola e edite os locais",
        },

        {
            path: "/painel-de-controle",
            icon: "bi bi-terminal-fill",
            title: "Painel de Controle",
            subtitle:
                "Monitore dos eventos do servidor e faça Backups no sistema",
        },
    ];

    const route = routes.find((r) =>
        matchPath(
            {
                path: r.path,
                end: true,
            },
            pathname
        )
    );

    return (
        <header className="all-pages-header">
            <div className="header-content">
                {route.icon &&
                    <div className="header-content-icon">
                        <i className={route.icon}></i>
                    </div>
                }
                <div className="header-content-text">
                    <h3>{route?.title || "Painel Administrativo"}</h3>
                    <p>{route?.subtitle || ""}</p>
                </div>
            </div>
            <div className="header-actions">
            {route.btn_title &&  route.btn_href &&
                    <button className="btn-header">
                        <Link to={route.btn_href}><i className={route.btn_icon || "bi bi-plus-lg"}></i> {route.btn_title}</Link>
                    </button>
            }
            </div>
        </header>
    );
}

export default Header;