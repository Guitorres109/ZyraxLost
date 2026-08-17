import { BrowserRouter, Routes, Route } from "react-router-dom";

import Home from "../pages/Home";
import ItemDetalhes from "../pages/ItemDetalhes";
import Login from "../pages/Login";
import PrivateRoute from "./PrivateRoute";

function AppRoutes() {
    return (
        <BrowserRouter>
            <Routes>

                <Route path="/" element={<Home />} />

                <Route path="/Login" element={<Login />} />

                <Route path="/cadastro" element={<Login />} />

                <Route
                    path="/item/:tipo/:id"
                    element={
                        <PrivateRoute>
                            <ItemDetalhes />
                        </PrivateRoute>
                    }
                />

            </Routes>
        </BrowserRouter>
    );
}

export default AppRoutes;