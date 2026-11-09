import { BrowserRouter, Routes, Route, useLocation} from "react-router-dom";
import { useEffect } from "react";
import Home from "../pages/Home";
import ItemDetalhes from "../pages/ItemDetalhes";
import Login from "../pages/Login";
import PrivateRoute from "./PrivateRoute";
import PublicarItem from "../pages/PublicarItem";
import Perfil from "../pages/Perfil";
import Cadastro from "../pages/Cadastro";

import Layout from "../components/layout/Layout";
import MeuPerfil from "../pages/MeuPerfil";
import Retirada from "../pages/Retirada";
import PoliticaPrivacidade from "../pages/PoliticaPrivacidade";
import RetiradaConcluida from "../components/RetiradaConcluida";
import Ranking from "../pages/Ranking";

function ScrollToTop() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return null;
}

function AppRoutes() {
    return (
        <BrowserRouter>
          <ScrollToTop />
            <Routes>

                {/* =========================
                    ROTAS PÚBLICAS
                ========================= */}


                <Route element={<Layout />}>

                    {/* Perfil público */}
                    <Route
                        path="/"
                        element={<Home />}
                    />

                    <Route
                        path="/item/:tipo/:nome"
                        element={<ItemDetalhes />}
                    />

                </Route>


                <Route
                    path="/login"
                    element={<Login />}
                />

                <Route
                    path="/cadastro"
                    element={<Cadastro />}
                />


                {/* =========================
                    ROTAS COM LAYOUT
                ========================= */}

                <Route element={<Layout />}>

                    {/* Perfil público */}
                    <Route
                        path="/:username"
                        element={<Perfil />}
                    />

                    {/* Ranking de Coins */}
                    <Route
                        path="/ranking"
                        element={<Ranking />}
                    />

                </Route>


                {/* =========================
                    ROTAS PRIVADAS + LAYOUT
                ========================= */}

                <Route
                    element={
                        <PrivateRoute>
                            <Layout />
                        </PrivateRoute>
                    }
                >

                    <Route
                        path="/retirada/:id"
                        element={<Retirada />}
                    />

                    <Route
                        path="/:username/me"
                        element={<MeuPerfil />}
                    />

                    <Route
                        path="/publicar"
                        element={<PublicarItem />}
                    />

                    <Route
                        path="/politica-de-privacidade"
                        element={<PoliticaPrivacidade />}
                    />

                </Route>

            </Routes>
            <RetiradaConcluida />
        </BrowserRouter>
    );
}

export default AppRoutes;