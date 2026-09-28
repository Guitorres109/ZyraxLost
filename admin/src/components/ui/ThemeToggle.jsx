import { FaMoon, FaSun } from "react-icons/fa";
import "../../style/layout/ui/ThemeToggle.css"
import useTheme from "../../hooks/useTheme";

export default function ThemeToggle() {
    const { theme, toggleTheme } = useTheme();

    return (
        <button
            type="button"
            className="theme-toggle"
            onClick={toggleTheme}
            aria-label={
                theme === "dark"
                    ? "Ativar modo claro"
                    : "Ativar modo escuro"
            }
        >
            {theme === "dark"
                ? <FaSun />
                : <FaMoon />
            }
        </button>
    );
}