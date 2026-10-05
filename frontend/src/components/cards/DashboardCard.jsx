import {
  Activity,
  Bell,
  BookOpen,
  Building2,
  CalendarDays,
  CircleDollarSign,
  ClipboardList,
  GraduationCap,
  Trophy,
  TrendingUp,
  Users,
} from "lucide-react";

const DashboardCard = ({ title, count }) => {
  const palette = {
    Students: {
      icon: Users,
      accent: "from-sky-500 to-cyan-400",
      badge: "Live",
      badgeClass: "bg-sky-50 text-sky-700",
    },
    Teachers: {
      icon: GraduationCap,
      accent: "from-violet-500 to-fuchsia-400",
      badge: "On duty",
      badgeClass: "bg-violet-50 text-violet-700",
    },
    Parents: {
      icon: Users,
      accent: "from-emerald-500 to-teal-400",
      badge: "Active",
      badgeClass: "bg-emerald-50 text-emerald-700",
    },
    Classes: {
      icon: Building2,
      accent: "from-amber-500 to-orange-400",
      badge: "Updated",
      badgeClass: "bg-amber-50 text-amber-700",
    },
    Books: {
      icon: BookOpen,
      accent: "from-indigo-500 to-blue-400",
      badge: "Available",
      badgeClass: "bg-indigo-50 text-indigo-700",
    },
    "Issued Books": {
      icon: BookOpen,
      accent: "from-pink-500 to-rose-400",
      badge: "Tracked",
      badgeClass: "bg-pink-50 text-pink-700",
    },
    "Paid Fees": {
      icon: CircleDollarSign,
      accent: "from-emerald-500 to-lime-400",
      badge: "Collected",
      badgeClass: "bg-emerald-50 text-emerald-700",
    },
    "Pending Fees": {
      icon: CircleDollarSign,
      accent: "from-rose-500 to-red-400",
      badge: "Review",
      badgeClass: "bg-rose-50 text-rose-700",
    },
    "My Subjects": {
      icon: BookOpen,
      accent: "from-sky-500 to-cyan-400",
      badge: "Active",
      badgeClass: "bg-sky-50 text-sky-700",
    },
    "My Classes": {
      icon: Building2,
      accent: "from-amber-500 to-orange-400",
      badge: "Live",
      badgeClass: "bg-amber-50 text-amber-700",
    },
    "Attendance Taken": {
      icon: CalendarDays,
      accent: "from-emerald-500 to-lime-400",
      badge: "Captured",
      badgeClass: "bg-emerald-50 text-emerald-700",
    },
    "Marks Uploaded": {
      icon: ClipboardList,
      accent: "from-violet-500 to-fuchsia-400",
      badge: "Submitted",
      badgeClass: "bg-violet-50 text-violet-700",
    },
    Attendance: {
      icon: CalendarDays,
      accent: "from-emerald-500 to-lime-400",
      badge: "On track",
      badgeClass: "bg-emerald-50 text-emerald-700",
    },
    "Attendance %": {
      icon: CalendarDays,
      accent: "from-emerald-500 to-lime-400",
      badge: "On track",
      badgeClass: "bg-emerald-50 text-emerald-700",
    },
    Grade: {
      icon: Trophy,
      accent: "from-orange-500 to-amber-400",
      badge: "Top",
      badgeClass: "bg-amber-50 text-amber-700",
    },
    "Active Alerts": {
      icon: Bell,
      accent: "from-cyan-500 to-sky-400",
      badge: "Attention",
      badgeClass: "bg-cyan-50 text-cyan-700",
    },
  };

  const selected = palette[title] || {
    icon: Activity,
    accent: "from-slate-700 to-slate-500",
    badge: "Overview",
    badgeClass: "bg-slate-100 text-slate-700",
  };

  const Icon = selected.icon;

  return (
    <div className="group relative overflow-hidden rounded-2xl border border-slate-200/80 bg-white/95 p-6 shadow-[0_24px_70px_-40px_rgba(15,23,42,0.22)] transition duration-200 hover:-translate-y-1 hover:border-cyan-200 hover:shadow-[0_24px_75px_-30px_rgba(14,116,144,0.3)] before:absolute before:inset-x-0 before:top-0 before:h-1 before:bg-linear-to-r before:from-cyan-400 before:to-indigo-500">
      <div className="flex items-start justify-between gap-4">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-slate-400">
            {title}
          </p>
          <p className="mt-3 text-3xl font-bold tracking-tight text-slate-900">
            {count}
          </p>
        </div>

        <div
          className={`flex h-12 w-12 items-center justify-center rounded-2xl bg-linear-to-br ${selected.accent} text-white shadow-[0_16px_40px_-20px_rgba(15,23,42,0.55)]`}
        >
          <Icon size={20} />
        </div>
      </div>

      <div className="mt-5 flex items-center justify-between gap-3">
        <span className="text-xs uppercase tracking-[0.24em] text-slate-400">
          Snapshot
        </span>
        <span
          className={`inline-flex items-center gap-2 rounded-full border border-slate-200 px-3 py-1 text-[10px] font-semibold ${selected.badgeClass}`}
        >
          <TrendingUp size={12} />
          {selected.badge}
        </span>
      </div>
    </div>
  );
};

export default DashboardCard;
