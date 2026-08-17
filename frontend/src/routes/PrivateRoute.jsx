import { Navigate, useLocation } from "react-router-dom";

function PrivateRoute({ children }) {
    const location = useLocation();

    const usuario = localStorage.getItem("pz_usuario");
    const token = localStorage.getItem("pz_token");

    if (!usuario || !token) {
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