import { useEffect, useState } from "react";
import { useNotification } from "../components/layout/NotificationProvider";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const baseUrl = import.meta.env.VITE_API_URL;


import { ArrowRight, GraduationCap, LockKeyhole, Mail, ShieldCheck } from "lucide-react";

const Login = () => {
  const [email, setEmail] = useState("");
  const { showToast, confirmAction } = useNotification();
  const [password, setPassword] = useState("");

  const navigate = useNavigate();

useEffect(() => {
  const token = localStorage.getItem("token");
  const storedUser = localStorage.getItem("user");

  console.log("Token:", token);
  console.log("Stored User:", storedUser);

  let user = null;

  if (storedUser && storedUser !== "undefined") {
    try {
      user = JSON.parse(storedUser);
    } catch (err) {
      console.error("JSON Parse Error:", err);
      localStorage.removeItem("user");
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
      navigate("/teacher/dashboard", { replace: true });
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
      localStorage.setItem("token", response.data.token);
      localStorage.setItem("user", JSON.stringify(response.data.user));

      const role = response.data.user.role;

      if (role === "superAdmin") {
        navigate("/super-admin/dashboard");
      } else if (role === "admin") {
        navigate("/admin/dashboard");
      } else if (role === "teacher") {
        navigate("/teacher/dashboard");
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
    <div className="min-h-screen bg-gradient-to-br from-slate-100 via-slate-50 to-slate-100 px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto flex min-h-[calc(100vh-3rem)] max-w-5xl items-center justify-center">
        <div className="grid w-full overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-[0_30px_80px_-28px_rgba(15,23,42,0.45)] lg:grid-cols-[1.05fr_0.95fr]">
          <div className="relative hidden overflow-hidden bg-slate-950 p-10 text-white lg:flex lg:flex-col lg:justify-between">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(56,189,248,0.20),_transparent_30%),radial-gradient(circle_at_bottom_right,_rgba(139,92,246,0.18),_transparent_35%)]" />
            <div className="relative z-10">
              <div className="mb-6 flex h-14 w-14 items-center justify-center rounded-2xl bg-gradient-to-br from-sky-500 to-indigo-500 text-white shadow-[0_18px_35px_-18px_rgba(56,189,248,0.9)]">
                <GraduationCap size={24} />
              </div>

              <p className="text-[11px] font-semibold uppercase tracking-[0.32em] text-slate-300">
                Qodematrix Product
              </p>
              <h1 className="mt-4 text-4xl font-semibold tracking-tight text-white">
                Qodematrix School ERP
              </h1>
              <p className="mt-3 max-w-md text-sm text-slate-300">
                Launch your school into the future with one platform for
                administration, learning, operations, and parent engagement.
              </p>
            </div>

            <div className="relative z-10 rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur-sm">
              <div className="flex items-center gap-2 text-sm font-medium text-slate-100">
                <ShieldCheck size={16} />
                Secure access for every role
              </div>
              <p className="mt-2 text-sm text-slate-300">
                One shared login experience for Super Admin, Admin, Teacher,
                Student, and Parent.
              </p>
            </div>

          </div>


          <div className="p-6 sm:p-8 lg:p-10">
            <div className="mb-8">
              <p className="text-[11px] font-semibold uppercase tracking-[0.32em] text-slate-400">
                Qodematrix Access
              </p>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
                Welcome Back
              </h2>
              <p className="mt-2 text-sm text-slate-500">
                Sign in to launch your Qodematrix School experience.
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Email
                </label>
                <div className="relative">
                  <Mail
                    size={16}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    type="email"
                    placeholder="Enter Email"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-3 text-sm text-slate-700 outline-none transition duration-200 placeholder:text-slate-400 focus:border-slate-300 focus:bg-white focus:ring-4 focus:ring-slate-200"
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
                    type="password"
                    placeholder="Enter Password"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-3 text-sm text-slate-700 outline-none transition duration-200 placeholder:text-slate-400 focus:border-slate-300 focus:bg-white focus:ring-4 focus:ring-slate-200"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                  />
                </div>
              </div>

              <button
                className="mt-2 inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-sky-500 to-indigo-600 px-4 py-3 text-sm font-semibold text-white shadow-[0_25px_45px_-30px_rgba(59,130,246,0.75)] transition duration-200 hover:-translate-y-0.5 hover:opacity-95"
                onClick={handleLogin}
              >
                Sign in to Qodematrix
                <ArrowRight size={18} />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Login;
