import { Bell, LogOut, Search, ShieldCheck, UserRound } from "lucide-react";
import { useNavigate } from "react-router-dom";

const Navbar = () => {
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem("user"));

  const roleLabels = {
    superAdmin: "Super Admin",
    admin: "Admin",
    teacher: "Teacher",
    student: "Student",
    parent: "Parent",
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
  };

  const buttonClass =
    "inline-flex items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-sky-500 to-indigo-600 px-5 py-3 text-sm font-semibold text-white shadow-[0_16px_36px_-22px_rgba(59,130,246,0.7)] transition duration-200 hover:-translate-y-0.5 hover:opacity-95";

  return (
    <header className="sticky top-0 z-20 border-b border-slate-200/70 bg-white/95 px-4 py-4 shadow-sm backdrop-blur-lg md:px-6">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex min-w-0 items-center gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-3xl bg-gradient-to-br from-sky-500 to-indigo-600 text-white shadow-[0_18px_40px_-24px_rgba(56,189,248,0.8)]">
            <UserRound size={22} />
          </div>

          <div className="min-w-0">
            <h1 className="truncate text-xl font-semibold text-slate-900 md:text-2xl">
              Welcome, {user?.name}
            </h1>
            <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-slate-500">
              <span className="inline-flex items-center gap-2 rounded-full bg-sky-100 px-3 py-1 text-sky-700 shadow-sm">
                <ShieldCheck size={14} />
                {roleLabels[user?.role]}
              </span>
              <span className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1 text-slate-700 shadow-sm">
                <Bell size={14} className="text-slate-500" />
                Live dashboard
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center lg:justify-end">
          <div className="relative w-full sm:w-80">
            <Search
              size={18}
              className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              type="search"
              placeholder="Search the portal"
              className="w-full rounded-3xl border border-slate-200 bg-white/95 py-3.5 pl-12 pr-3 text-sm text-slate-700 outline-none transition duration-200 placeholder:text-slate-400 focus:border-sky-300 focus:bg-white focus:ring-2 focus:ring-sky-200"
            />
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              className="relative inline-flex h-12 w-12 items-center justify-center rounded-3xl border border-slate-200 bg-white text-slate-600 transition duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:bg-slate-50"
              aria-label="Notifications"
            >
              <Bell size={18} />
              <span className="absolute right-2 top-2 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-white" />
            </button>

            <button onClick={handleLogout} className={buttonClass}>
              <LogOut size={16} />
              Logout
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
