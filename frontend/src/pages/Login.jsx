import { useEffect, useState } from "react";
import { useNotification } from "../components/layout/NotificationProvider";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const baseUrl = import.meta.env.VITE_API_URL || "/api";

import { ArrowRight, Eye, EyeOff, LockKeyhole, Mail, ShieldCheck } from "lucide-react";

const Login = () => {
  const [email, setEmail] = useState("");
  const { showToast, confirmAction } = useNotification();
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const navigate = useNavigate();

useEffect(() => {
  const token = sessionStorage.getItem("token");
  const storedUser = sessionStorage.getItem("user");

  console.log("Token:", token);
  console.log("Stored User:", storedUser);

  let user = null;

  if (storedUser && storedUser !== "undefined") {
    try {
      user = JSON.parse(storedUser);
    } catch (err) {
      console.error("JSON Parse Error:", err);
      sessionStorage.removeItem("user");
      return;
    }
  }

  if (!token || !user) return;

  switch (user.role) {
    case "superAdmin":
      navigate("/super-admin/dashboard", { replace: true });
      break;
    case "admin":
      navigate("/admin/dashboard", { replace: true });
      break;
    case "teacher":
      navigate(user.isSupervisor ? "/supervisor/dashboard" : "/teacher/dashboard", { replace: true });
      break;
    case "student":
      navigate("/student/dashboard", { replace: true });
      break;
    case "parent":
      navigate("/parent/dashboard", { replace: true });
      break;
    default:
      break;
  }
}, [navigate]);


  const handleLogin = async () => {
    try {
       const response = await axios.post(
      `${baseUrl}/auth/login`,
      {
        email,
        password,
      }
    );
      sessionStorage.setItem("token", response.data.token);
      sessionStorage.setItem("user", JSON.stringify(response.data.user));

      const role = response.data.user.role;

      if (role === "superAdmin") {
        navigate("/super-admin/dashboard");
      } else if (role === "admin") {
        navigate("/admin/dashboard");
      } else if (role === "teacher") {
        navigate(response.data.user.isSupervisor ? "/supervisor/dashboard" : "/teacher/dashboard");
      } else if (role === "student") {
        navigate("/student/dashboard");
      } else if (role === "parent") {
        navigate("/parent/dashboard");
      }
    } catch (error) {
  console.log("Status:", error.response?.status);
  console.log("Data:", error.response?.data);
  console.log("Full Error:", error);

  showToast(
    error.response?.data?.message || "Something went wrong",
    "error",
  );
}
}

  return (
    <div className="min-h-screen bg-linear-to-br from-cyan-50 via-slate-50 to-indigo-100 px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto flex min-h-[calc(100vh-3rem)] max-w-6xl items-center justify-center">
        <div className="grid w-full overflow-hidden rounded-3xl border border-white/80 bg-white shadow-[0_30px_90px_-28px_rgba(15,23,42,0.42)] lg:grid-cols-[1.05fr_0.95fr]">
          <div className="relative hidden overflow-hidden bg-linear-to-br from-[#082f49] via-[#0b3c49] to-[#172554] p-10 text-white lg:flex lg:flex-col lg:justify-between">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,rgba(103,232,249,0.22),transparent_30%),radial-gradient(circle_at_bottom_right,rgba(251,191,36,0.18),transparent_35%)]" />
            <div className="relative z-10">
              <div className="mb-6 flex h-14 w-14 items-center justify-center overflow-hidden rounded-2xl bg-white shadow-[0_18px_35px_-18px_rgba(103,232,249,0.9)] ring-4 ring-cyan-200/10">
                <img
                  src="/logo.png"
                  alt="QodeMatrix Logo"
                  className="h-14 w-14 object-cover"
                />
              </div>
              <p className="text-[11px] font-bold uppercase tracking-[0.32em] text-amber-200">
                QodeMatrix Product
              </p>
              <h1 className="mt-4 text-4xl font-bold tracking-tight text-white">
                QodeMatrix School ERP
              </h1>
              <p className="mt-3 max-w-md text-sm text-slate-300">
                Launch your school into the future with one platform for
                administration, learning, operations, and parent engagement.
              </p>
            </div>

            <div className="relative z-10 rounded-2xl border border-cyan-100/20 bg-cyan-950/30 p-4 backdrop-blur-sm">
              <div className="flex items-center gap-2 text-sm font-bold text-cyan-50">
                <ShieldCheck size={16} />
                Secure access for every role
              </div>
              <p className="mt-2 text-sm leading-relaxed text-cyan-50/75">
                One shared login experience for Super Admin, Admin, Teacher,
                Student, and Parent.
              </p>
            </div>

          </div>


          <div className="relative p-6 sm:p-8 lg:p-10">
            <div className="absolute right-8 top-8 hidden h-2 w-16 rounded-full bg-linear-to-r from-cyan-400 to-indigo-500 sm:block" />
            <div className="mb-8">
              <p className="text-[11px] font-bold uppercase tracking-[0.32em] text-cyan-700">
                QodeMatrix Access
              </p>
              <h2 className="mt-3 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
                Welcome Back
              </h2>
              <p className="mt-2 text-sm text-slate-500">
                Sign in to launch your QodeMatrix School experience.
              </p>
            </div>

            <form className="space-y-4" onSubmit={(e) => {
              e.preventDefault();
              handleLogin();
            }}>
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Student ID or Email
                </label>
                <div className="relative">
                  <Mail
                    size={16}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    type="text"
                    placeholder="Enter Student ID or email"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-3 text-sm text-slate-700 outline-none transition duration-200 placeholder:text-slate-400 hover:border-cyan-200 focus:border-cyan-400 focus:bg-white focus:ring-4 focus:ring-cyan-100"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Password
                </label>
                <div className="relative">
                  <LockKeyhole
                    size={16}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter Password"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-11 text-sm text-slate-700 outline-none transition duration-200 placeholder:text-slate-400 hover:border-cyan-200 focus:border-cyan-400 focus:bg-white focus:ring-4 focus:ring-cyan-100"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                  <button
                    type="button"
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    onClick={() => setShowPassword((visible) => !visible)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1 text-slate-400 transition hover:bg-cyan-50 hover:text-cyan-700"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-linear-to-r from-cyan-500 via-sky-500 to-indigo-600 px-4 py-3.5 text-sm font-bold text-white shadow-[0_25px_45px_-30px_rgba(59,130,246,0.75)] transition duration-200 hover:-translate-y-0.5 hover:from-cyan-600 hover:to-indigo-700"
              >
                Sign in to QodeMatrix
                <ArrowRight size={18} />
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
