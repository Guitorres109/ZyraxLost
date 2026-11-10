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
import Mapa from "../../components/ui/Mapa";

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
        itens_devolvidos: 0,
        usuario_coins: null
    });

    const [itens_perdidos, setItens_perdidos] = useState([]);
    const [itens_perdidos_analytics, setItens_perdidos_analytics] = useState([])
    const [itens_encontrados, setItens_encontrados] = useState([]);
    const [itens_encontrados_analytics, setItens_encontrados_analytics] = useState([]);
    const [itens_devolvidos, setItens_devolvidos] = useState([]);
    const [ranking, setRanking] = useState([]);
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

            const [itens_encontradosData, itens_perdidosData, itens_devolvidosData, rankingData, perdidosAnalytics, encontradosAnalytics] =
                await Promise.all([
                  api("GET", "/itens-encontrados"),
                  api("GET", "/itens-perdidos"),
                  api("GET", "/itens-devolvidos"),
                  api("GET", "/usuarios/social/coins/ranking"),
                  api("GET", "/itens-perdidos/analytics"),
                  api("GET", "/itens-encontrados/analytics"),
                ]);

            if (!ativo) return;

            setItens_encontrados(itens_encontradosData || []);
            setItens_perdidos(itens_perdidosData || []);
            setItens_devolvidos(itens_devolvidosData || [])
            setItens_encontrados_analytics(encontradosAnalytics || [])
            setItens_perdidos_analytics(perdidosAnalytics || [])
            setRanking(rankingData)
            const usuario_com_mais_coins = Array.isArray(rankingData) && rankingData.length > 0
                ? rankingData.reduce((maior, usuario) =>
                    Number(usuario.coins ?? 0) > Number(maior.coins ?? 0)
                        ? usuario
                        : maior
                )
                : null;

            setStats({
                itens_encontrados: itens_encontradosData?.length || 0,
                itens_perdidos: itens_perdidosData?.length || 0,
                itens_devolvidos: itens_devolvidosData?.length || 0,
                usuario_coins: usuario_com_mais_coins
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

        const perdidosArray = Array.isArray(itens_perdidos_analytics)
            ? itens_perdidos_analytics
            : [];

        perdidosArray.forEach((item) => {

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


        const perdidosArray = Array.isArray(itens_perdidos_analytics)
            ? itens_perdidos_analytics
            : [];

        const encontradosArray = Array.isArray(itens_encontrados_analytics)
            ? itens_encontrados_analytics
            : [];

        const devolvidosArray = Array.isArray(itens_devolvidos)
            ? itens_devolvidos
            : [];


        /*
        * Descobre o ano atual dos dados.
        * Caso não exista nenhum dado, usa o ano atual.
        */
        const todasAsDatas = [
            ...perdidosArray.map((item) => item?.data_perda),
            ...encontradosArray.map((item) => item?.data_encontro),
            ...devolvidosArray.map((item) => item?.data_devolucao)
        ].filter(Boolean);


        const anos = todasAsDatas
            .map((data) => {

                const dataObj = new Date(data);

                return Number.isNaN(dataObj.getTime())
                    ? null
                    : dataObj.getFullYear();

            })
            .filter((ano) => ano !== null);


        const anoAtual = anos.length > 0
            ? Math.max(...anos)
            : new Date().getFullYear();


        /*
        * Conta os registros de cada mês.
        */
        const contarPorMes = (array, campoData) => {

            return array.reduce((total, item) => {

                const data = item?.[campoData];

                if (!data) {
                    return total;
                }


                const dataObj = new Date(data);

                if (Number.isNaN(dataObj.getTime())) {
                    return total;
                }


                const ano = dataObj.getFullYear();

                const mes = dataObj.getMonth();


                /*
                * Só contabiliza registros do ano selecionado.
                */
                if (ano !== anoAtual) {
                    return total;
                }


                total[mes] += 1;

                return total;

            }, Array(12).fill(0));
        };


        const perdidosPorMes = contarPorMes(
            perdidosArray,
            "data_perda"
        );


        const encontradosPorMes = contarPorMes(
            encontradosArray,
            "data_encontro"
        );


        const devolvidosPorMes = contarPorMes(
            devolvidosArray,
            "data_devolucao"
        );


        return meses.map((mes, index) => ({

            mes,

            perdidos: perdidosPorMes[index],

            encontrados: encontradosPorMes[index],

            devolvidos: devolvidosPorMes[index]

        }));

    }, [
        itens_perdidos,
        itens_encontrados,
        itens_devolvidos
    ]);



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

                {/* <div className="dashboard-stat" id="stat-coins">
                    <div>
                        <h2>{stats.usuario_coins.nome}</h2>
                    </div>

                    <span className="dashboard-label">
                        Usuário com mais Coins
                    </span>

                    <i class="bi bi-coin card-icon"></i>

                </div> */}

            </div>

            
            <div className="dashboard-charts">
                {dadosPizza?.length > 0 && (
                    (usuario?.perfil === "Administrador" ||
                        usuario?.perfil === "Secretaria") && (
                        <div className="dashboard-charts">
                            <div className="dashboard-chart">
                                <div className="dashboard-table-header" id="dashboard-table-header">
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

                            <div className="dashboard-table-header" id="dashboard-table-header">
                                <h3>
                                    <i className="bi bi-bar-chart-line charts-icon"></i>
                                    Itens perdidos, encontrados e devolvidos por mês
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

                                    <Bar
                                        dataKey="devolvidos"
                                        name="Devolvidos"
                                        fill="#00aeff"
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

                    <div className="dashboard-table-header" id="stat-perdidos">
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

                      <div className="dashboard-table-header" id="stat-encontrados">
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
                {(usuario?.perfil === "Administrador") && (
                  <div className="dashboard-table">

                      <div className="dashboard-table-header" id="dashboard-table-header">
                          <h3>
                              <i className="bi bi-geo-alt-fill charts-icon"></i>
                              {" "}Locais dos Itens
                          </h3>
                      </div>

                      <Mapa/>

                  </div>
              )}
            </div>

        </div>

    );

}

export default Dashboard;