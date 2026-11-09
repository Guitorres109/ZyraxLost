
import { useEffect, useState, useRef } from "react";
import "../../style/components/Toast.css";

function Toast({
  id,
  type = "success",
  title,
  message,
  duration = 4000,
  onClose,
}) {
  const [saindo, setSaindo] = useState(false);
  const timerRef = useRef(null);
  const fechadoRef = useRef(false);

  const tempoSaida = 350;

  function fecharToast() {
    if (fechadoRef.current) return;

    fechadoRef.current = true;
    setSaindo(true);

    timerRef.current = setTimeout(() => {
      onClose(id);
    }, tempoSaida);
  }

  useEffect(() => {
    const timer = setTimeout(() => {
      fecharToast();
    }, duration);

    return () => {
      clearTimeout(timer);
      clearTimeout(timerRef.current);
    };
  }, [id, duration]);

  const icons = {
    success: "bi bi-check-circle-fill",
    error: "bi bi-exclamation-triangle-fill",
    warning: "bi bi-exclamation-circle-fill",
    info: "bi bi-info-circle-fill",
  };

  return (
    <div className={`toast toast-${type} ${saindo ? "toast-exit" : ""}`}>
      <div className="toast-icon">
        <i className={icons[type] || icons.info}></i>
      </div>

      <div className="toast-content">
        {title && <h4>{title}</h4>}
        <p>{message}</p>
      </div>

      <button
        className="toast-close"
        onClick={fecharToast}
        aria-label="Fechar notificação"
      >
        ×
      </button>

      <div
        className="toast-progress"
        style={{ animationDuration: `${duration}ms` }}
      />
    </div>
  )
}

export default Toast;