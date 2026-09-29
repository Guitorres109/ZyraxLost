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
            title: "Usuários",
            subtitle:
                "Gerencie os usuários e os níveis de acesso ao sistema.",
        },

        {
            path: "/retirada",
            title: "Retirada",
            subtitle:
                "Leia o QR Code do item ou informe manualmente o token de retirada.",
        },

        {
            path: "/itens-perdidos",
            title: "Itens Perdidos",
            subtitle:
                "Gerencie e visualize os itens perdidos pelos usuarios do sistema.",
        },

        {
            path: "/itens-encontrados",
            title: "Itens Encontrados",
            subtitle:
                "Gerencie e visualize os itens encontrados pelos usuarios do sistema.",
        },

        {
            path: "/similaridades",
            title: "Similaridades",
            subtitle:
                "Confira os itens perdidos e encontrados que possuem características semelhantes.",
        },

        {
            path: "/turmas",
            title: "Turmas",
            subtitle:
                "Gerencie as turmas e visualize os usuários vinculados a cada uma.",
            btn_title: "Nova Turma",
            btn_href: "/turmas/cadastrar"
        },

        {
            path: "/turmas/cadastrar",
            title: "Cadastrar nova Turma",
            subtitle:
                "Cadastre uma nova turma e defina o docente responsável.",
        },
        
        {
            path: "/locais",
            title: "Locais",
            subtitle:
                "Visualize o mapa da escola e edite os locais",
        },

        {
            path: "/painel-de-controle",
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
                <h3>{route?.title || "Painel Administrativo"}</h3>
                <p>{route?.subtitle || ""}</p>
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