import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "../pages/Home";
import ItemDetalhes from "../pages/ItemDetalhes";
import Login from "../pages/Login";

function AppRoutes() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/Login" element={<Login />} />
                <Route
                    path="/item/:tipo/:id"
                    element={<ItemDetalhes />}
                />
            </Routes>
        </BrowserRouter>
    );
}

export default AppRoutes;