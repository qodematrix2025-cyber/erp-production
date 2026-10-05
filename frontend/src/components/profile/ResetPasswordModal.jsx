import { useState } from "react";
import axios from "axios";
import { X } from "lucide-react";
import { useNotification } from "../layout/NotificationProvider";

const ResetPasswordModal = ({ isOpen, onClose, userId, userName }) => {
  const { showToast } = useNotification();

  const [formData, setFormData] = useState({
    temporaryPassword: "",
    confirmPassword: "",
  });

  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleClose = () => {
    setFormData({
      temporaryPassword: "",
      confirmPassword: "",
    });

    onClose();
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();

    if (!formData.temporaryPassword || !formData.confirmPassword) {
      showToast("All fields are required", "error");
      return;
    }

    if (formData.temporaryPassword !== formData.confirmPassword) {
      showToast("Passwords do not match", "error");
      return;
    }

    try {
      setLoading(true);

      const token = sessionStorage.getItem("token");

      const { data } = await axios.put(
        `/api/auth/reset-password/${userId}`,
        {
          temporaryPassword: formData.temporaryPassword,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      showToast(data.message, "success");
      handleClose();
    } catch (error) {
      showToast(
        error.response?.data?.message || "Failed to reset password",
        "error",
      );
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/40 p-4">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_30px_80px_-32px_rgba(15,23,42,0.75)]">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h2 className="text-xl font-semibold text-slate-900">
              Reset Password
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Reset password for{" "}
              <span className="font-semibold text-slate-700">{userName}</span>
            </p>
          </div>

          <button
            type="button"
            onClick={handleClose}
            className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100"
          >
            <X size={20} />
          </button>
        </div>

        <form onSubmit={handleResetPassword} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Temporary Password
            </label>

            <input
              type="password"
              name="temporaryPassword"
              value={formData.temporaryPassword}
              onChange={handleChange}
              placeholder="Enter temporary password"
              className="w-full rounded-xl border border-slate-300 px-4 py-2 focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-slate-700">
              Confirm Password
            </label>

            <input
              type="password"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              placeholder="Confirm temporary password"
              className="w-full rounded-xl border border-slate-300 px-4 py-2 focus:border-blue-500 focus:outline-none"
            />
          </div>

          <div className="flex flex-col gap-3 pt-2 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={handleClose}
              className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Cancel
            </button>

            <button
              type="submit"
              disabled={loading}
              className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loading ? "Resetting..." : "Reset Password"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ResetPasswordModal;
