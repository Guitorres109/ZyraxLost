import { Navigate, useLocation } from "react-router-dom";

function PrivateRoute({ children }) {
    const location = useLocation();

    const usuario = localStorage.getItem("pz_usuario");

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