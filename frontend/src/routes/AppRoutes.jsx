import { BrowserRouter, Routes, Route } from "react-router-dom";

import Home from "../pages/Home";
import ItemDetalhes from "../pages/ItemDetalhes";
import Login from "../pages/Login";
import PrivateRoute from "./PrivateRoute";
import PublicarItem from "../pages/PublicarItem";
import Perfil from "../pages/Perfil";
import Cadastro from "../pages/Cadastro";

function AppRoutes() {
    return (
        <BrowserRouter>
            <Routes>

                <Route path="/" element={<Home />} />

                <Route path="/Login" element={<Login />} />

                <Route path="/cadastro" element={<Cadastro />} />

                <Route path="/:username" element={<Perfil/>}/>

                <Route
                    path="/item/:tipo/"
                    element={
                        <PrivateRoute>
                            <ItemDetalhes />
                        </PrivateRoute>
                    }
                />

                <Route
                    path="/publicar"
                    element={
                        <PrivateRoute>
                            <PublicarItem />
                        </PrivateRoute>
                    }
                />

            </Routes>
        </BrowserRouter>
    );
}

export default AppRoutes;