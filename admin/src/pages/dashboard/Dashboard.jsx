import { useEffect, useMemo, useState } from "react";
import "../../style/Pages/Dashboard.css";
import { api } from "../../services/api";
import { Link } from "react-router-dom"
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
    "#6366F1",
    "#818CF8",
    "#A5B4FC",
    "#C7D2FE",
    "#E0E7FF",
];

function Dashboard() {

    const [usuario, setUsuario] = useState(null);
    const [stats, setStats] = useState({
        itens_perdidos: 0,
        itens_encontrados: 0,
    });

    const [itens_perdidos, setItens_perdidos] = useState([]);
    const [itens_encontrados, setItens_encontrados] = useState([]);
    const [itens_devolvidos, setItens_devolvidos] = useState([]);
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

            const [itens_encontradosData, itens_perdidosData, itens_devolvidosData] =
                await Promise.all([
                  api("GET", "/itens-encontrados"),
                  api("GET", "/itens-perdidos"),
                  api("GET", "/itens-devolvidos")
                ]);

            if (!ativo) return;

            setItens_encontrados(itens_encontradosData || []);
            setItens_perdidos(itens_perdidosData || []);
            setItens_devolvidos(itens_devolvidosData || [])

            setStats({
                itens_encontrados: itens_encontradosData?.length || 0,
                itens_perdidos: itens_perdidosData?.length || 0,
                itens_devolvidos: itens_devolvidosData?.length || 0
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
        const locais = {};

        (itens_perdidos || []).forEach((item) => {
            const local = item?.local?.trim();

            if (!local) return;

            locais[local] = (locais[local] || 0) + 1;
        });

        return Object.entries(locais)
            .map(([name, value]) => ({
                name,
                value
            }))
            .sort((a, b) => b.value - a.value);
    }, [itens_perdidos]);

    const dadosGrafico = useMemo(() => {
    const meses = [
        "Jan", "Fev", "Mar", "Abr", "Mai", "Jun",
        "Jul", "Ago", "Set", "Out", "Nov", "Dez"
    ];

    // Garante que sempre teremos arrays
    const perdidosArray = Array.isArray(itens_perdidos)
        ? itens_perdidos
        : [];

    const encontradosArray = Array.isArray(itens_encontrados)
        ? itens_encontrados
        : [];

    const devolvidosArray = Array.isArray(itens_devolvidos)
        ? itens_devolvidos
        : [];

    const resultado = meses.map((mes, index) => {

        const perdidos = perdidosArray.reduce((total, item) => {
            const data = item?.data_perda;

            if (!data) return total;

            const partes = String(data).split("-");

            if (partes.length !== 3) return total;

            const mesItem = parseInt(partes[1], 10) - 1;

            return mesItem === index
                ? total + 1
                : total;
        }, 0);

        const encontrados = encontradosArray.reduce((total, item) => {
            const data = item?.data_encontro;

            if (!data) return total;

            const partes = String(data).split("-");

            if (partes.length !== 3) return total;

            const mesItem = parseInt(partes[1], 10) - 1;

            return mesItem === index
                ? total + 1
                : total;
        }, 0);

        const devolvidos = devolvidosArray.reduce((total, item) => {
            const data = item?.data_devolucao;

            if (!data) return total;

            const partes = String(data).split("-");

            if (partes.length !== 3) return total;

            const mesItem = parseInt(partes[1], 10) - 1;

            return mesItem === index
                ? total + 1
                : total;
        }, 0);

        return {
            mes,
            perdidos,
            encontrados,
            devolvidos
        };
    });

    return resultado;
}, [itens_perdidos, itens_encontrados, itens_devolvidos]);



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

                <div className="dashboard-stat" id="stat-perdidos">

                    <h2>{stats.itens_perdidos}</h2>

                    <span className="dashboard-label">
                        Itens Perdidos
                    </span>

                    <i className="bi bi-box-seam card-icon"></i>

                </div>

                <div className="dashboard-stat" id="stat-encontrados">

                    <h2>{stats.itens_encontrados}</h2>

                    <span className="dashboard-label">
                        Itens Encontrados
                    </span>

                    <i className="bi bi-box-seam-fill card-icon"></i>

                </div>

                <div className="dashboard-stat" id="stat-devolvidos">

                    <h2>{stats.itens_devolvidos}</h2>

                    <span className="dashboard-label">
                        Itens Devolvidos
                    </span>

                    <i className="bi bi-shield-fill-check card-icon"></i>

                </div>

            </div>

            
            <div className="dashboard-charts">
                {dadosPizza?.length > 0 && (
                    (usuario?.perfil === "Administrador" ||
                        usuario?.perfil === "Secretaria") && (
                        <div className="dashboard-charts">
                            <div className="dashboard-chart">
                                <div className="dashboard-table-header">
                                    <h3>
                                        <i className="bi bi-geo-alt-fill charts-icon"></i>
                                        {" "}Locais onde mais se perdem itens
                                    </h3>
                                    <Link className="btn-primary" to="/locais">
                                        <i className="bi bi-box-arrow-in-up-right"></i>
                                        Ver Mapa
                                    </Link>
                                </div>

                                <ResponsiveContainer width="100%" height={320}>
                                  <PieChart>
                                      <Pie
                                          data={dadosPizza}
                                          dataKey="value"
                                          nameKey="name"
                                          cx="50%"
                                          cy="45%"
                                          innerRadius={65}
                                          outerRadius={100}
                                          paddingAngle={2}
                                          cornerRadius={3}
                                          stroke="none"
                                      >
                                          {dadosPizza.map((_, index) => (
                                              <Cell
                                                  key={`cell-${index}`}
                                                  fill={COLORS[index % COLORS.length]}
                                              />
                                          ))}
                                      </Pie>

                                      <Tooltip
                                          cursor={false}
                                          contentStyle={{
                                              background: "#000000",
                                              border: "1px solid #E5E7EB",
                                              borderRadius: "8px",
                                              boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
                                              fontSize: "13px",
                                          }}
                                      />

                                      <Legend
                                          verticalAlign="bottom"
                                          height={32}
                                          iconType="circle"
                                          iconSize={7}
                                          wrapperStyle={{
                                              fontSize: "12px",
                                              color: "#6B7280",
                                          }}
                                      />
                                  </PieChart>
                              </ResponsiveContainer>

                            </div>
                        </div>
                    )
                )}

                {(usuario?.perfil === 'Administrador' || usuario?.perfil === 'Usuario') && (
                  <div className="dashboard-charts">
                      {dadosPizza?.length > 0 && 
                        <div className="dashboard-chart">

                            <div className="dashboard-table-header">
                                <h3>
                                    <i className="bi bi-bar-chart-line charts-icon"></i>
                                    Itens perdidos e encontrados por mês
                                </h3>
                            </div>

                            <ResponsiveContainer width="100%" height={320}>
                                <BarChart
                                    data={dadosGrafico}
                                    margin={{
                                        top: 10,
                                        right: 20,
                                        left: 0,
                                        bottom: 5,
                                    }}
                                    barGap={5}
                                >
                                    <CartesianGrid
                                        strokeDasharray="3 3"
                                        stroke="#E5E7EB"
                                        vertical={false}
                                    />

                                    <XAxis
                                        dataKey="mes"
                                        axisLine={false}
                                        tickLine={false}
                                        tick={{
                                            fill: "#6B7280",
                                            fontSize: 12,
                                        }}
                                    />

                                    <YAxis
                                        allowDecimals={false}
                                        axisLine={false}
                                        tickLine={false}
                                        tick={{
                                            fill: "#6B7280",
                                            fontSize: 12,
                                        }}
                                    />

                                    <Tooltip
                                        cursor={{ fill: "#00000054" }}
                                        contentStyle={{
                                            background: "#FFFFFF",
                                            border: "1px solid #E5E7EB",
                                            borderRadius: "8px",
                                            boxShadow: "0 4px 12px rgba(0, 0, 0, 0.08)",
                                            fontSize: "13px",
                                        }}
                                    />

                                    <Legend
                                        verticalAlign="bottom"
                                        height={35}
                                        iconType="circle"
                                        iconSize={8}
                                        wrapperStyle={{
                                            fontSize: "12px",
                                            color: "#6B7280",
                                        }}
                                    />

                                    <Bar
                                        dataKey="perdidos"
                                        name="Perdidos"
                                        fill="#EF4444"
                                        radius={[5, 5, 0, 0]}
                                        barSize={18}
                                    />

                                    <Bar
                                        dataKey="encontrados"
                                        name="Encontrados"
                                        fill="#10B981"
                                        radius={[5, 5, 0, 0]}
                                        barSize={18}
                                    />

                                </BarChart>
                            </ResponsiveContainer>

                        </div> 
                      }
                  </div>
              )}
            </div>
            <div className="dashboard-lists">
                {(usuario?.perfil === 'Administrador' || usuario?.perfil === 'Usuario') && (
                <div className="dashboard-table">

                    <div className="dashboard-table-header">
                        <h3><i className="bi bi-box-seam charts-icon"></i> Itens Perdidos</h3>
                    </div>
                    <table>
                        <thead>
                            <tr>
                                <th>Item</th>
                                <th>Categoria</th>
                                <th>Data da Perda</th>
                            </tr>
                        </thead>
                        <tbody>
                            {itens_perdidos.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan="2"
                                        className="empty"
                                    >
                                        Nenhuma notícia cadastrada.
                                    </td>
                                </tr>
                            ) : (

                                [...itens_perdidos]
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

                                                    {noticia.categoria}

                                                </span>

                                            </td>

                                            <td>

                                                <span className="td-value">

                                                    {noticia.data_perda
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
                
                {(usuario?.perfil === "Administrador") && (
                  <div className="dashboard-table">

                      <div className="dashboard-table-header">
                          <h3>
                              <i className="bi bi-box-seam-fill charts-icon"></i>
                              {" "}Itens Encontrados
                          </h3>
                      </div>

                      <table>
                          <thead>
                              <tr>
                                  <th>Item</th>
                                  <th>Categoria</th>
                                  <th>Data do Encontro</th>
                              </tr>
                          </thead>

                          <tbody>
                              {itens_encontrados.length === 0 ? (
                                  <tr>
                                      <td
                                          colSpan="2"
                                          className="empty"
                                      >
                                          Nenhum item encontrado cadastrado.
                                      </td>
                                  </tr>
                              ) : (
                                  [...itens_encontrados]
                                      .sort((a, b) => {
                                          if (!a.data_encontro) return 1;
                                          if (!b.data_encontro) return -1;

                                          return (
                                              new Date(b.data_encontro) -
                                              new Date(a.data_encontro)
                                          );
                                      })
                                      .slice(0, 5)
                                      .map((item) => (
                                          <tr key={item.id}>
                                              <td>
                                                  <span className="td-value">
                                                      {item.titulo || "-"}
                                                  </span>
                                              </td>

                                              <td>
                                                  <span className="td-value">
                                                      {item.categoria || "-"}
                                                  </span>
                                              </td>

                                              <td>
                                                  <span className="td-value">
                                                      {item.data_encontro
                                                          ? new Date(
                                                                `${item.data_encontro}T00:00:00`
                                                            ).toLocaleDateString("pt-BR")
                                                          : "-"}
                                                  </span>
                                              </td>
                                          </tr>
                                      ))
                              )}
                          </tbody>
                      </table>

                  </div>
              )}
            </div>

        </div>

    );

}

export default Dashboard;