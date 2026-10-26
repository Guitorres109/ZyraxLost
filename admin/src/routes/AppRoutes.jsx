import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";

import PrivateRoute from "./PrivateRoute";
import RoleRoute from "./RoleRoute";

// Layout
import Layout from "../components/layout/Layout";

// Páginas
import Login from "../pages/auth/Login";
import Dashboard from "../pages/dashboard/Dashboard";
import ItensEncontrados from "../pages/itens/ItensEncontrados";
import ItensPerdidos from "../pages/itens/ItensPerdidos";
import Retirada from "../pages/retirada/Retirada";
import Painel_de_controle from "../pages/painel-de-controle/Painel";

import Usuarios from "../pages/usuarios/Usuarios";
import Similaridades from "../pages/similaridades/Similaridades";
import Turmas from "../pages/turmas/Turmas";
import NovaTurma from "../pages/turmas/novaTurma";
import Locais from "../pages/locais/Locais";
import ItensDevolvidos from "../pages/itens/ItensDevolvidos";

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
          
          <Route
            path="retirada"
            element={
              <RoleRoute roles={["Administrador"]}>
                <Retirada />
              </RoleRoute>
            }
          />

          <Route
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
          />

          <Route
            path="itens-devolvidos"
            element={
              <RoleRoute roles={["Administrador"]}>
                <ItensDevolvidos />
              </RoleRoute>
            }
          />

          <Route
            path="painel-de-controle"
            element={
              <RoleRoute roles={["Administrador"]}>
                <Painel_de_controle />
              </RoleRoute>
            }
          />

          <Route
            path="similaridades"
            element={
              <RoleRoute roles={["Administrador"]}>
                <Similaridades/>
              </RoleRoute>
            }
          />

          <Route
            path="turmas"
            element={
              <RoleRoute roles={["Administrador"]}>
                <Turmas/>
              </RoleRoute>
            }
          />

          <Route
            path="turmas/cadastrar"
            element={
              <RoleRoute roles={["Administrador"]}>
                <NovaTurma/>
              </RoleRoute>
            }
          />

          <Route
            path="locais"
            element={
              <RoleRoute roles={["Administrador"]}>
                <Locais/>
              </RoleRoute>
            }
          />

        </Route>

        {/* Qualquer rota inválida */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default AppRoutes;