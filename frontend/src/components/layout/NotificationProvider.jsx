import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import ToastNotification from "./ToastNotification";
import ConfirmationDialog from "./ConfirmationDialog";

const NotificationContext = createContext(null);

export const NotificationProvider = ({ children }) => {
  const [toast, setToast] = useState(null);
  const [confirmation, setConfirmation] = useState({
    open: false,
    title: "",
    description: "",
  });
  const confirmResolver = useRef(null);

  const showToast = useCallback((message, type = "success") => {
    setToast({ message, type });
  }, []);

  const closeToast = useCallback(() => {
    setToast(null);
  }, []);

  useEffect(() => {
    if (!toast) return;

    const timer = setTimeout(() => {
      setToast(null);
    }, 3000);

    return () => clearTimeout(timer);
  }, [toast]);

  const confirmAction = useCallback((title, description) => {
    return new Promise((resolve) => {
      confirmResolver.current = resolve;
      setConfirmation({
        open: true,
        title,
        description,
      });
    });
  }, []);

  const handleConfirm = useCallback(() => {
    setConfirmation((prev) => ({ ...prev, open: false }));
    confirmResolver.current?.(true);
    confirmResolver.current = null;
  }, []);

  const cancelConfirmation = useCallback(() => {
    setConfirmation((prev) => ({ ...prev, open: false }));
    confirmResolver.current?.(false);
    confirmResolver.current = null;
  }, []);

  const value = useMemo(
    () => ({ showToast, confirmAction, closeToast }),
    [showToast, confirmAction, closeToast],
  );

  return (
    <NotificationContext.Provider value={value}>
      {children}
      <ToastNotification toast={toast} onClose={closeToast} />
      <ConfirmationDialog
        open={confirmation.open}
        title={confirmation.title}
        description={confirmation.description}
        onConfirm={handleConfirm}
        onCancel={cancelConfirmation}
      />
    </NotificationContext.Provider>
  );
};

export const useNotification = () => {
  const context = useContext(NotificationContext);
  if (!context) {
    throw new Error(
      "useNotification must be used within a NotificationProvider",
    );
  }
  return context;
};
