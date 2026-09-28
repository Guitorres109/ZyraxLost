import { useEffect, useMemo, useState } from "react";
import "../../style/Pages/Dashboard.css";
import { api } from "../../services/api";
import {getUsuario} from "../../services/authService";

import {
    ResponsiveContainer,
    PieChart,
    Pie,
    Cell,
    Tooltip,
    Legend,
    BarChart,
    CartesianGrid,
    XAxis,
    YAxis,
    Bar
} from "recharts";

const COLORS = [
    "#8b2237",
    "#d97706",
    "#2563eb",
    "#16a34a",
    "#9333ea"
];

const meses = [
    "Jan",
    "Fev",
    "Mar",
    "Abr",
    "Mai",
    "Jun",
    "Jul",
    "Ago",
    "Set",
    "Out",
    "Nov",
    "Dez"
];

function Dashboard() {

    const [usuario, setUsuario] = useState(null);
    const [stats, setStats] = useState({
        noticias: 0,
        pastorais: 0,
        intencoes: 0
    });

    const [noticias, setNoticias] = useState([]);
    const [pastorais, setPastorais] = useState([]);
    const [intencoes, setIntencoes] = useState([]);
    const [carregando, setCarregando] = useState(true);

    useEffect(() => {
    let ativo = true;

    async function carregarUsuario() {
        try {
            const data = await getUsuario();

            if (ativo) {
                setUsuario(data.usuario ?? data);
            }
        } catch (error) {
            console.error("Erro ao carregar usuário:", error);

            if (ativo) {
                setUsuario(null);
            }
        }
    }

    carregarUsuario();

    return () => {
        ativo = false;
    };
}, []);


useEffect(() => {
    if (!usuario) return;

    let ativo = true;

    async function carregarDados() {
        try {
            setCarregando(true);

            const podeVerIntencoes =
                usuario.perfil === "Administrador" ||
                usuario.perfil === "Secretaria";

            const [noticiasData, pastoraisData, intencoesData] =
                await Promise.all([
                    api("GET", "/noticias"),
                    api("GET", "/pastorais"),
                    podeVerIntencoes
                        ? api("GET", "/intencoes")
                        : Promise.resolve([])
                ]);

            if (!ativo) return;

            setNoticias(noticiasData || []);
            setPastorais(pastoraisData || []);
            setIntencoes(intencoesData || []);

            setStats({
                noticias: noticiasData?.length || 0,
                pastorais: pastoraisData?.length || 0,
                intencoes: intencoesData?.length || 0
            });

        } catch (error) {
            console.error("Erro ao carregar dashboard:", error);
        } finally {
            if (ativo) {
                setCarregando(false);
            }
        }
    }

    carregarDados();

    return () => {
        ativo = false;
    };
}, [usuario]);

    /*
    ============================================
    GRÁFICO DE INTENÇÕES
    ============================================
    */

    const dadosPizza = useMemo(() => {

        const tipos = {};

        intencoes.forEach((i) => {

            tipos[i.tipo] = (tipos[i.tipo] || 0) + 1;

        });

        return Object.entries(tipos).map(([name, value]) => ({
            name,
            value
        }));

    }, [intencoes]);

    /*
    ============================================
    NOTÍCIAS POR MÊS
    ============================================
    */

    const noticiasMes = useMemo(() => {

        const dados = meses.map((mes) => ({
            mes,
            total: 0
        }));

        noticias.forEach((n) => {

            if (!n.createdAt) return;

            const d = new Date(
                n.createdAt.replace(" ", "T")
            );

            dados[d.getMonth()].total++;

        });

        return dados;

    }, [noticias]);

    if (carregando) {
        return (
            <div className="dashboard-loading">
                <div className="dashboard-spinner"></div>
                <p>Carregando dashboard...</p>
            </div>
        );
    }

    return (

        <div className="dashboard">

            {/* ===========================
                CARDS
                =========================== */}

            <div className="dashboard-grid">

                <div className="dashboard-card">

                    <h2>{stats.noticias}</h2>

                    <span className="dashboard-label">
                        Notícias
                    </span>

                    <i className="bi bi-newspaper card-icon"></i>

                </div>

                <div className="dashboard-card">

                    <h2>{stats.pastorais}</h2>

                    <span className="dashboard-label">
                        Pastorais
                    </span>

                    <i className="bi bi-people-fill card-icon"></i>

                </div>
                {(usuario?.perfil === 'Administrador' || usuario?.perfil === 'Secretaria') && (
                <div className="dashboard-card">

                    <h2>{stats.intencoes}</h2>

                    <span className="dashboard-label">
                        Intenções
                    </span>

                    <i className="bi bi-journal-text card-icon"></i>

                </div>)}

            </div>

            
            <div className="dashboard-charts">
                {dadosPizza?.length > 0 && (
                    (usuario?.perfil === "Administrador" ||
                        usuario?.perfil === "Secretaria") && (
                        <div className="dashboard-charts">
                            <div className="dashboard-chart">
                                <div className="dashboard-table-header">
                                    <h3>
                                        <i className="bi bi-journal-text charts-icon"></i>
                                        {" "}Intenções por Tipo
                                    </h3>
                                </div>

                                <ResponsiveContainer width="100%" height={320}>
                                    <PieChart>
                                        <Pie
                                            data={dadosPizza}
                                            dataKey="value"
                                            nameKey="name"
                                            outerRadius={110}
                                            label
                                        >
                                            {dadosPizza.map((_, index) => (
                                                <Cell
                                                    key={index}
                                                    fill={
                                                        COLORS[index % COLORS.length]
                                                    }
                                                />
                                            ))}
                                        </Pie>

                                        <Tooltip />
                                        <Legend />
                                    </PieChart>
                                </ResponsiveContainer>
                            </div>
                        </div>
                    )
                )}

                {(usuario?.perfil === 'Administrador' || usuario?.perfil === 'Usuario') && (
                    <div className="dashboard-charts">
                        <div className="dashboard-chart">
                            <div className="dashboard-table-header">
                                <h3><i className="bi bi-newspaper charts-icon"></i> Notícias por Mês</h3>
                            </div>

                            <ResponsiveContainer
                                width="100%"
                                height={320}
                            >
                                <BarChart data={noticiasMes}>

                                    <CartesianGrid
                                        strokeDasharray="3 3"
                                    />

                                    <XAxis
                                        dataKey="mes"
                                    />

                                    <YAxis />

                                    <Tooltip />

                                    <Bar
                                        dataKey="total"
                                        radius={[8, 8, 0, 0]}
                                        fill="#8b2237"
                                    />

                                </BarChart>
                            </ResponsiveContainer>

                        </div>

                    </div>
                )}
            </div>
            <div className="dashboard-lists">
                {(usuario?.perfil === 'Administrador' || usuario?.perfil === 'Usuario') && (
                <div className="dashboard-table">

                    <div className="dashboard-table-header">
                        <h3><i className="bi bi-newspaper charts-icon"></i> Últimas Notícias</h3>
                    </div>
                    <table>
                        <thead>
                            <tr>
                                <th>Título</th>
                                <th>Data</th>
                            </tr>
                        </thead>
                        <tbody>
                            {noticias.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan="2"
                                        className="empty"
                                    >
                                        Nenhuma notícia cadastrada.
                                    </td>
                                </tr>
                            ) : (

                                [...noticias]
                                    .sort((a, b) => {

                                        if (!a.createdAt) return 1;
                                        if (!b.createdAt) return -1;

                                        return (
                                            new Date(
                                                b.createdAt.replace(" ", "T")
                                            ) -
                                            new Date(
                                                a.createdAt.replace(" ", "T")
                                            )
                                        );

                                    })
                                    .slice(0, 5)
                                    .map((noticia) => (

                                        <tr
                                            key={noticia.id}
                                        >

                                            <td>

                                                <span className="td-value">

                                                    {noticia.titulo}

                                                </span>

                                            </td>

                                            <td>

                                                <span className="td-value">

                                                    {noticia.createdAt
                                                        ? new Date(
                                                              noticia.createdAt.replace(
                                                                  " ",
                                                                  "T"
                                                              )
                                                          ).toLocaleDateString(
                                                              "pt-BR"
                                                          )
                                                        : "-"}

                                                </span>

                                            </td>

                                        </tr>

                                    ))

                            )}

                        </tbody>

                    </table>

                </div>)}
                
                {(usuario?.perfil === 'Administrador' || usuario?.perfil === 'Secretaria') && (
                <div className="dashboard-table">

                    <div className="dashboard-table-header">

                        <h3><i className="bi bi-journal-text charts-icon"></i>  Últimas Intenções</h3>

                    </div>

                    <table>

                        <thead>

                            <tr>

                                <th>Nome</th>
                                <th>Tipo</th>
                                <th>Data</th>

                            </tr>

                        </thead>

                        <tbody>

                            {intencoes.length === 0 ? (

                                <tr>

                                    <td
                                        colSpan="3"
                                        className="empty"
                                    >

                                        Nenhuma intenção cadastrada.

                                    </td>

                                </tr>

                            ) : (

                                [...intencoes]
                                    .sort((a, b) => b.id - a.id)
                                    .slice(0, 5)
                                    .map((item) => (

                                        <tr
                                            key={item.id}
                                        >

                                            <td>

                                                <span className="td-value">

                                                    {item.nome}

                                                </span>

                                            </td>

                                            <td>

                                                <span className="badge">

                                                    {item.tipo}

                                                </span>

                                            </td>

                                            <td>

                                                <span className="td-value">
                                                    {new Date(item.data).toLocaleDateString("pt-BR")}
                                                </span>

                                            </td>

                                        </tr>

                                    ))

                            )}

                        </tbody>

                    </table>

                </div>)}

            </div>

            <div className="dashboard-pastorais">

                <div className="dashboard-table-header">

                    <h3><i className="bi bi-people-fill charts-icon"></i> Pastorais</h3>

                </div>

                <div className="pastorais-list-main">

                    {pastorais.length === 0 ? (

                        <p className="empty">

                            Nenhuma pastoral cadastrada.

                        </p>

                    ) : (

                        pastorais.map((pastoral) => (

                            <div
                                key={pastoral.id}
                                className="pastoral-card-main"
                            >

                                <img
                                    src={`http://localhost:3000/api/imagens/${pastoral.logo}`}
                                    alt={pastoral.nome}
                                />

                                <div className="pastoral-info-main">

                                    <h4>

                                        {pastoral.nome}

                                    </h4>

                                    <span>

                                        {pastoral.coordenadores}

                                    </span>

                                </div>

                            </div>

                        ))

                    )}

                </div>

            </div>

        </div>

    );

}

export default Dashboard;