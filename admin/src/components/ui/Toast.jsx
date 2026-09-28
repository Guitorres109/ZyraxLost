import { useEffect } from "react";
import "../../style/components/Toast.css";

function Toast({
  id,
  type = "success",
  title,
  message,
  duration = 4000,
  onClose,
}) {
  useEffect(() => {
    const timer = setTimeout(() => {
      onClose(id);
    }, duration);

    return () => clearTimeout(timer);
  }, [id, duration, onClose]);

  const icons = {
    success: "✓",
    error: "✕",
    warning: "!",
    info: "i",
  };

  return (
    <div className={`toast toast-${type}`}>
      <div className="toast-icon">{icons[type]}</div>

      <div className="toast-content">
        {title && <h4>{title}</h4>}
        <p>{message}</p>
      </div>

      <button
        className="toast-close"
        onClick={() => onClose(id)}
      >
        ×
      </button>

      <div
        className="toast-progress"
        style={{ animationDuration: `${duration}ms` }}
      />
    </div>
  );
}

export default Toast;