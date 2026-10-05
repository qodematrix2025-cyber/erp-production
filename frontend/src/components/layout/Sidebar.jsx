import { NavLink } from "react-router-dom";
import {
  BadgeCheck,
  BellRing,
  BookOpen,
  Building2,
  CalendarCheck2,
  CalendarRange,
  CircleDollarSign,
  ClipboardList,
  FileText,
  GraduationCap,
  LayoutDashboard,
  LibraryBig,
  LogOut,
  NotebookTabs,
  School,
  ShieldCheck,
  UserCheck,
  Users,
  UserRound,
  X,
} from "lucide-react";
import { useLocation, useNavigate } from "react-router-dom";
import { useEffect, useRef } from "react";

const Sidebar = ({ mobile = false, onClose }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const navigationRef = useRef(null);
  const user = JSON.parse(sessionStorage.getItem("user") || "null") || {};

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });
  }, [location.pathname]);

  useEffect(() => {
    if (!mobile) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [mobile]);

  useEffect(() => {
    const savedScrollTop = sessionStorage.getItem("sidebar-scroll-top");
    const navigation = navigationRef.current;

    if (navigation && savedScrollTop) {
      requestAnimationFrame(() => {
        navigation.scrollTop = Number(savedScrollTop);
      });
    }

    return () => {
      if (navigation) {
        sessionStorage.setItem("sidebar-scroll-top", String(navigation.scrollTop));
      }
    };
  }, []);

  const saveSidebarScroll = () => {
    if (navigationRef.current) {
      sessionStorage.setItem(
        "sidebar-scroll-top",
        String(navigationRef.current.scrollTop),
      );
    }
  };

  const dashboardPath =
    user?.role === "superAdmin"
      ? "/super-admin/dashboard"
      : user?.role === "admin"
      ? "/admin/dashboard"
      : user?.role === "teacher" && user?.isSupervisor
      ? "/supervisor/dashboard"
      : user?.role === "teacher"
      ? "/teacher/dashboard"
      : user?.role === "parent"
      ? "/parent/dashboard"
      : "/student/dashboard";

  const roleLabels = {
    superAdmin: "Super Admin",
    admin: "Admin",
    teacher: "Teacher",
    student: "Student",
    parent: "Parent",
  };

  const navItemClass = ({ isActive }) =>
    `group relative flex items-center gap-3 rounded-2xl border border-transparent px-3 py-2.5 text-sm font-semibold transition duration-200 ${
      isActive
        ? "border-white/20 bg-linear-to-r from-white/20 via-cyan-200/15 to-indigo-200/15 text-white shadow-[0_10px_24px_-18px_rgba(8,47,73,0.5)] before:absolute before:left-0 before:top-2 before:h-[calc(100%-1rem)] before:w-1 before:rounded-full before:bg-linear-to-b before:from-amber-300 before:to-cyan-200"
        : "text-blue-50/85 hover:border-white/15 hover:bg-white/10 hover:text-white"
    }`;

  const sidebarIconClass =
    "flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/20 bg-linear-to-br from-cyan-300/30 via-sky-400/20 to-indigo-400/30 text-white shadow-[0_8px_18px_-14px_rgba(8,47,73,0.6)] transition duration-200 group-hover:border-white/40 group-hover:from-cyan-300/45 group-hover:to-indigo-400/45";

  const handleNavigation = (event, to) => {
    if (
      event.button !== 0 ||
      event.metaKey ||
      event.ctrlKey ||
      event.shiftKey ||
      event.altKey
    ) {
      return;
    }

    event.preventDefault();
    saveSidebarScroll();
    onClose?.();
    navigate(to);
  };

  const renderLink = (to, label, Icon) => (
    <li key={to}>
      <NavLink
        to={to}
        className={navItemClass}
        onClick={(event) => handleNavigation(event, to)}
      >
        <span className={sidebarIconClass}>
          <Icon size={16} />
        </span>
        <span>{label}</span>
      </NavLink>
    </li>
  );

  const handleLogout = () => {
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");
    onClose?.();
    navigate("/");
  };

  const content = (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="border-b border-white/10 p-4">
        <div className="overflow-hidden rounded-2xl border border-white/20 bg-linear-to-br from-white/15 via-cyan-300/10 to-indigo-400/20 p-4 shadow-[0_18px_35px_-20px_rgba(8,47,73,0.35)] backdrop-blur-sm">
          <div className="mb-4 flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center overflow-hidden rounded-2xl bg-white shadow-[0_20px_40px_-24px_rgba(56,189,248,0.75)]">
              <img
                src="/logo.png"
                alt="QodeMatrix Logo"
                className="h-11 w-11 object-cover"
              />
            </div>

            <div>
              <h2 className="text-base font-bold tracking-tight text-white">QodeMatrix Portal</h2>
                <p className="mt-0.5 text-[10px] font-medium uppercase tracking-[0.18em] text-cyan-100">School workspace</p>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-xl border border-white/15 bg-slate-950/25 px-3 py-2 text-xs text-blue-50/80">
            <span className="h-2 w-2 rounded-full bg-emerald-300 shadow-[0_0_12px_rgba(110,231,183,0.8)]" />
            <span className="min-w-0 truncate font-semibold text-white">{user?.name || "Portal user"}</span>
            <span className="ml-auto shrink-0 text-blue-100/85">{roleLabels[user?.role] || "User"}</span>
          </div>
        </div>
      </div>

      <nav ref={navigationRef} className="min-h-0 flex-1 overscroll-contain overflow-y-auto px-3 py-4 scrollbar-thin [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-slate-700/70">
        <div className="space-y-6">
          <div className="space-y-2">
            <p className="px-3 text-[10px] font-bold tracking-[0.22em] text-cyan-100/90 uppercase">Overview</p>

            <ul className="space-y-1">
              {renderLink(dashboardPath, "Dashboard", LayoutDashboard)}
              {renderLink("/profile", "My Profile", UserRound)}
            </ul>
          </div>

          {user?.role === "superAdmin" && (
            <div className="space-y-2">
              <p className="px-3 text-[10px] font-bold tracking-[0.22em] text-cyan-100/90 uppercase">Administration</p>
              <ul className="space-y-1">
                {renderLink("/schools", "Schools", Building2)}
                {renderLink("/admins", "Admins", ShieldCheck)}
              </ul>
            </div>
          )}

          {user?.role === "admin" && (
            <>
              <div className="space-y-2">
                <p className="px-3 text-[10px] font-bold tracking-[0.22em] text-cyan-100/90 uppercase">People</p>
                <ul className="space-y-1">
                  {renderLink("/teachers", "Teachers", GraduationCap)}
                  {renderLink("/supervisors", "Supervisors", UserCheck)}
                  {renderLink("/students", "Students", Users)}
                  {renderLink("/classes", "Classes", School)}
                </ul>
              </div>

              <div className="space-y-2">
                <p className="px-3 text-[10px] font-bold tracking-[0.22em] text-cyan-100/90 uppercase">Operations</p>
                <ul className="space-y-1">
                  {renderLink("/assign-teacher", "Assign Teacher", GraduationCap)}
                  {renderLink("/assign-roll-no", "Assign Roll No", BadgeCheck)}
                  {renderLink("/books", "Books", LibraryBig)}
                  {renderLink("/issue-book", "Issue Book", BookOpen)}
                  {renderLink("/issued-books", "Pending Books", BookOpen)}
                  {renderLink("/book-history", "Book History", LibraryBig)}
                  {renderLink("/fees", "Fees", CircleDollarSign)}
                  {renderLink("/notices", "Notice Board", BellRing)}
                </ul>
              </div>

              <div className="space-y-2">
                <p className="px-3 text-[10px] font-bold tracking-[0.22em] text-cyan-100/90 uppercase">Academics</p>
                <ul className="space-y-1">
                  {renderLink("/attendance-report", "Attendance Report", CalendarRange)}
                  {renderLink("/teacher-attendance", "Teacher Attendance", CalendarRange)}
                  {renderLink("/teacher-salaries", "Teacher Salaries", CircleDollarSign)}
                  {renderLink("/leaves", "Leave Management", FileText)}
                  {renderLink("/time-slots", "Time Slots", CalendarRange)}
                  {renderLink("/timetable", "Timetable", CalendarRange)}
                  {renderLink("/subjects", "Subjects", NotebookTabs)}
                  {renderLink("/marks", "Marks", BadgeCheck)}
                  {renderLink("/result-percentage", "Result Percentage", BadgeCheck)}
                  {renderLink("/class-topper", "Class Topper", GraduationCap)}
                  {renderLink("/report-card", "Report Card", FileText)}
                  {renderLink("/assignments", "Assignments", ClipboardList)}
                  {renderLink("/events", "Events", CalendarCheck2)}
                </ul>
              </div>
            </>
          )}

          {user?.role === "student" && (
            <div className="space-y-2">
              <p className="px-3 text-[10px] font-bold tracking-[0.22em] text-cyan-100/90 uppercase">Student Portal</p>
              <ul className="space-y-1">
                {renderLink("/student/report-card", "My Report Card", FileText)}
                {renderLink("/student/attendance", "My Attendance", CalendarRange)}
                {renderLink("/student/books", "My Issued Books", BookOpen)}
                {renderLink("/student/subjects", "My Subjects", NotebookTabs)}
                {renderLink("/student/fees", "My Fees", CircleDollarSign)}
                {renderLink("/student/notices", "Notice Board", BellRing)}
                {renderLink("/student/timetable", "My Timetable", CalendarRange)}
                {renderLink("/student/apply-leave", "Apply Leave", FileText)}
                {renderLink("/student/my-leaves", "My Leaves", FileText)}
                {renderLink("/student/assignments", "Assignments", ClipboardList)}
                {renderLink("/student/events", "Events", CalendarCheck2)}
              </ul>
            </div>
          )}

          {user?.role === "teacher" && (
            <div className="space-y-2">
              <p className="px-3 text-[10px] font-bold tracking-[0.22em] text-cyan-100/90 uppercase">{user?.isSupervisor ? "Supervisor Workspace" : "Teacher Workspace"}</p>
              <ul className="space-y-1">
                {user?.isSupervisor
                  ? renderLink("/student-admission", "Student Admission", Users)
                  : renderLink("/teacher/add-student", "Add Student", Users)}
                {renderLink("/teacher/subjects", "My Subjects", NotebookTabs)}
                {renderLink("/teacher/attendance", "Attendance", CalendarRange)}
                {renderLink("/teacher/attendance-records", "Attendance Records", CalendarRange)}
                {renderLink("/teacher/marks", "Marks", BadgeCheck)}
                {renderLink("/teacher/notices", "Notice Board", BellRing)}
                {renderLink("/teacher/timetable", "My Timetable", CalendarRange)}
                {renderLink("/teacher/apply-leave", "Apply Leave", FileText)}
                {renderLink("/teacher/my-leaves", "My Leaves", FileText)}
                {renderLink("/teacher/assignments", "Assignments", ClipboardList)}
                {renderLink("/teacher/events", "Events", CalendarCheck2)}
                {renderLink("/teacher-self-attendance", "My Attendance", CalendarRange)}
                {renderLink("/teacher/my-salary", "My Salary", CircleDollarSign)}
                {renderLink("/teacher-student-attendance-report", "Student Attendance Report", CalendarRange)}
              </ul>
            </div>
          )}

          {user?.role === "parent" && (
            <div className="space-y-2">
              <p className="px-3 text-[10px] font-bold tracking-[0.22em] text-cyan-100/90 uppercase">Parent Access</p>
              <ul className="space-y-1">
                {renderLink("/parent/profile", "Child Profile", UserRound)}
                {renderLink("/parent/attendance", "Child Attendance", CalendarRange)}
                {renderLink("/parent/report-card", "Child Report Card", FileText)}
                {renderLink("/parent/books", "Child Books", BookOpen)}
                {renderLink("/parent/fees", "Child Fees", CircleDollarSign)}
                {renderLink("/parent/notices", "Notice Board", BellRing)}
                {renderLink("/parent/timetable", "Child Timetable", CalendarRange)}
                {renderLink("/parent/leaves", "Child Leave History", FileText)}
                {renderLink("/parent/assignments", "Child Assignments", ClipboardList)}
                {renderLink("/parent/events", "Child Events", CalendarCheck2)}
              </ul>
            </div>
          )}
        </div>
      </nav>

      <footer className="shrink-0 border-t border-white/15 bg-slate-950/15 p-3">
        <button
          type="button"
          onClick={handleLogout}
          className="group flex w-full items-center gap-3 rounded-2xl border border-transparent px-3 py-2.5 text-sm font-semibold text-blue-50/85 transition duration-200 hover:border-rose-200/30 hover:bg-rose-500/15 hover:text-white"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-rose-400/20 text-rose-100 transition group-hover:bg-rose-400/35">
            <LogOut size={16} />
          </span>
          <span>Logout</span>
        </button>
        <p className="mt-2 text-center text-[10px] font-medium uppercase tracking-[0.2em] text-blue-100/70">
          QodeMatrix Portal
        </p>
      </footer>
    </div>
  );

  if (mobile) {
    return (
      <aside className="fixed inset-0 z-[100] flex lg:hidden">
        <div className="fixed inset-0 bg-black/40" onClick={onClose} />
        <div className="relative z-[101] flex h-full w-[min(18rem,calc(100vw-1rem))] flex-col overflow-hidden border-r border-white/15 bg-linear-to-br from-[#0b3a66] via-[#0e7490] to-[#312e81] text-white shadow-lg">
          <div className="flex items-center justify-between border-b border-white/10 px-4 py-4">
            <span className="text-sm font-semibold uppercase tracking-[0.24em] text-cyan-100">Menu</span>
            <button
              type="button"
              aria-label="Close menu"
              onClick={onClose}
              className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-white/10 text-white transition hover:bg-white/20"
            >
              <X size={16} />
            </button>
          </div>
          {content}
        </div>
      </aside>
    );
  }

  return (
    <>
      <aside
        className="hidden fixed left-0 w-72 flex-col overflow-hidden border-r border-white/15 bg-linear-to-br from-[#0b3a66] via-[#0e7490] to-[#312e81] text-white shadow-[12px_0_40px_-28px_rgba(8,47,73,0.7)] lg:flex"
        style={{
          top: "var(--navbar-height, 60px)",
          height: "calc(100vh - var(--navbar-height, 60px))",
        }}
      >
        {content}
      </aside>
      <div className="hidden w-72 shrink-0 lg:block" aria-hidden="true" />
    </>
  );
};

export default Sidebar;
