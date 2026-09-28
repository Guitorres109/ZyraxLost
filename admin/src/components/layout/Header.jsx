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
                "Bem-vindo ao sistema de gerenciamento do site da Paróquia Nossa Senhora de Fátima do Jd. Tranquilidade.",
        },

        {
            path: "/noticias",
            title: "Notícias",
            subtitle:
                "Gerencie as notícias publicadas no site da paróquia.",
            btn_title: "Nova Noticia",
            btn_href: "/noticias/nova",
        },

        {
            path: "/noticias/nova",
            title: "Nova Notícia",
            subtitle:
                "Crie uma nova notícia para publicação no site.",
        },

        {
            path: "/noticias/:id",
            title: "Editar Notícia",
            subtitle:
                "Atualize as informações da notícia selecionada.",
        },

        {
            path: "/pastorais",
            title: "Pastorais",
            subtitle:
                "Visualize e gerencie todas as pastorais cadastradas.",
            btn_title: "Nova Pastoral",
            btn_href: "/pastorais/nova"
        },

        {
            path: "/pastorais/nova",
            title: "Nova Pastoral",
            subtitle:
                "Cadastre uma nova pastoral da paróquia.",
        },

        {
            path: "/pastorais/:id",
            title: "Editar Pastoral",
            subtitle:
                "Edite os dados da pastoral selecionada.",
        },

        {
            path: "/horarios",
            title: "Horários",
            subtitle:
                "Gerencie os horários de missas, confissões e atendimentos.",                
        },

        {
            path: "/sacramentos",
            title: "Sacramentos",
            subtitle:
                "Gerencie as informações sobre os sacramentos na paróquia.",
        },

        {
            path: "/sacramentos/:id",
            title: "Editar Sacramento",
            subtitle:
                "Edite as informações sobre este sacramento.",
        },

        {
            path: "/presbiteros",
            title: "Presbíteros",
            subtitle:
                "Cadastre e atualize as informações dos presbíteros da paróquia.",
            btn_title: "Novo Presbítero",
            btn_href: "/presbiteros/novo"
        },
        {
            path: "/presbiteros/novo",
            title: "Novo Presbítero",
            subtitle:
                "Cadastre um novo presbítero da paróquia.",
        },
        {
            path: "/presbiteros/:nome",
            title: "Editar Presbítero",
            subtitle:
                "Atualize as informações do presbítero selecionado.",
        },

        {
            path: "/usuarios",
            title: "Usuários",
            subtitle:
                "Gerencie os usuários e os níveis de acesso ao sistema.",
        },

        {
            path: "/intencoes",
            title: "Intenções",
            subtitle:
                "Visualize e administre as intenções enviadas pelos fiéis.",
            btn_title: "Nova Intenção",
            btn_href: "/intencoes/nova"
        },

        {
            path: "/intencoes/nova",
            title: "Nova intenção",
            subtitle:
                "Cadastre uma Nova intenção para as Missas",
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
            <ThemeToggle />
            </div>
        </header>
    );
}

export default Header;