import { Navigate, useLocation } from "react-router-dom";

function PrivateRoute({ children }) {
    const location = useLocation();

    const logado = localStorage.getItem("logado");

    if (!logado) {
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