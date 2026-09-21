import {
    BrowserRouter,
    Routes,
    Route
} from "react-router-dom";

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

function AppRoutes() {
    return (
        <BrowserRouter>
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
                        path="/item/:tipo"
                        element={<ItemDetalhes />}
                    />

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

                </Route>

            </Routes>
        </BrowserRouter>
    );
}

export default AppRoutes;