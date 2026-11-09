import { createPortal } from "react-dom";
import "../../style/components/Overlay.css"

function Overlay({ children, onClose }) {
    return createPortal(
        <div
            className="overlay"
            onMouseDown={(event) => {
                if (event.target === event.currentTarget) {
                    onClose?.();
                }
            }}
        >
            {children}
        </div>,
        document.body
    );
}

export default Overlay;