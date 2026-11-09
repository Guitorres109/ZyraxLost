import '../../style/components/Modal.css';
import Overlay from './Overlay';

function Modal({
  open,
  title,
  children,
  onClose,
  onSubmit,
  submitText = "Salvar",
  cancelText = "Cancelar",
  loading = false,
  width = "600px",
}) {
  if (!open) return null;

  return (
    <Overlay onClick={onClose}>
      <div
        className="modal-container"
        style={{ maxWidth: width }}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="modal-header">
          <h2>{title}</h2>

          {/* <button
            className="modal-close"
            onClick={onClose}
            type="button"
          >
            ✕
          </button> */}
        </div>

        <form onSubmit={onSubmit}>
          <div className="modal-body">
            {children}
          </div>

          <div className="modal-footer">
            <button
              type="button"
              className="btn-secondary-modal"
              onClick={onClose}
            >
              {cancelText}
            </button>

            <button
              type="submit"
              className="btn-primary-modal"
              disabled={loading}
            >
              {loading ? "Salvando..." : submitText}
            </button>
          </div>
        </form>
      </div>
    </Overlay>
  );
}

export default Modal;