import { BrowserRouter, Routes, Route } from "react-router-dom";
import Home from "../pages/Home";

function AppRoutes() {
    return (
        <BrowserRouter>
            <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/itens-perdidos" element={<Home />} />
                <Route path="/itens-perdidos/post" element={<Home />} />
                <Route path="/itens-encontrados" element={<Home />} />
                <Route path="/itens-encontrados/post" element={<Home />} />
            </Routes>
        </BrowserRouter>
    );
}

export default AppRoutes;