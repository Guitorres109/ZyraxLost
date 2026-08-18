import { Navigate, useLocation } from "react-router-dom";
import { api } from "../services/api";

function PrivateRoute({ children }) {
    const location = useLocation();

    // const logado = localStorage.getItem("logado");
    const usuario = api("GET", "auth/me")
    console.log(usuario)

    if (!usuario) {
        return (
            <Navigate
                to="/Login"
                replace
                state={{ from: location.pathname }}
            />
        );
    }

    return children;
}

export default PrivateRoute;