import "../../style/components/Footer.css";
import { Link } from "react-router-dom";

export default function Footer() {
    const ano = new Date().getFullYear();

    return (
        <footer>
            <div className="footer-content">
                <img
                    className="footer-logo"
                    src="/Logo-Zyrax-(dark).svg"
                    alt="Zyrax Lost"
                />

                <p>
                    &copy; {ano} Zyrax Lost — Todos os direitos reservados.
                </p>

                <Link
                    className="footer-link"
                    to="/politica-de-privacidade"
                >
                    Política de privacidade
                </Link>
            </div>
        </footer>
    );
}