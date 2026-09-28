import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import PrivateRoute from "./PrivateRoute";
import RoleRoute from "./RoleRoute";

// Layout
import Layout from "../components/layout/Layout";

// Páginas
import Login from "../pages/auth/Login";
import Dashboard from "../pages/dashboard/Dashboard";

import Usuarios from "../pages/usuarios/Usuarios";

function AppRoutes() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Login */}
        <Route path="/login" element={<Login />} />

        {/* Área Administrativa */}
        <Route
          path="/"
          element={
            <PrivateRoute>
              <Layout />
            </PrivateRoute>
          }
        >
          <Route index element={<Dashboard />} />

          <Route
            path="usuarios"
            element={
              <RoleRoute roles={["Administrador"]}>
                <Usuarios />
              </RoleRoute>
            }
          />
          
          {/* <Route
            path="retirada"
            element={
              <RoleRoute roles={["Administrador"]}>
                <Retirada />
              </RoleRoute>
            }
          /> */}
          {/* <Route
            path="itens-perdidos"
            element={
              <RoleRoute roles={["Administrador"]}>
                <ItensPerdidos />
              </RoleRoute>
            }
          />
          <Route
            path="itens-encontrados"
            element={
              <RoleRoute roles={["Administrador"]}>
                <ItensEncontrados />
              </RoleRoute>
            }
          /> */}

        </Route>

        {/* Qualquer rota inválida */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default AppRoutes;