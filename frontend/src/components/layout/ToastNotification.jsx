import { AlertCircle, CheckCircle2, X } from "lucide-react";

const ToastNotification = ({ toast, onClose }) => {
  if (!toast) return null;

  return (
    <div className="fixed right-4 top-4 z-[200] max-w-sm rounded-2xl border border-slate-200 bg-white p-3 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)]">
      <div className="flex items-start gap-3">
        <div
          className={`flex h-9 w-9 items-center justify-center rounded-xl ${
            toast.type === "success"
              ? "bg-emerald-50 text-emerald-600"
              : "bg-rose-50 text-rose-600"
          }`}
        >
          {toast.type === "success" ? (
            <CheckCircle2 size={18} />
          ) : (
            <AlertCircle size={18} />
          )}
        </div>

        <div className="pt-0.5">
          <p className="text-sm font-semibold text-slate-800">
            {toast.type === "success" ? "Success" : "Notice"}
          </p>
          <p className="text-sm text-slate-600">{toast.message}</p>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="ml-auto flex h-8 w-8 items-center justify-center rounded-full text-slate-500 transition hover:bg-slate-100 hover:text-slate-700"
        >
          <X size={16} />
        </button>
      </div>
    </div>
  );
};

export default ToastNotification;
