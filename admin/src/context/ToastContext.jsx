import { createContext, useState } from "react";
import ToastContainer from "../components/ui/ToastContainer";

export const ToastContext = createContext();

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  function addToast({
    type = "success",
    title,
    message,
    duration = 4000,
  }) {
    const id = Date.now() + Math.random();

    setToasts((old) => [
      ...old,
      {
        id,
        type,
        title,
        message,
        duration,
      },
    ]);
  }

  function removeToast(id) {
    setToasts((old) => old.filter((t) => t.id !== id));
  }

  return (
    <ToastContext.Provider
      value={{
        addToast,
      }}
    >
      {children}

      <ToastContainer
        toasts={toasts}
        removeToast={removeToast}
      />
    </ToastContext.Provider>
  );
}