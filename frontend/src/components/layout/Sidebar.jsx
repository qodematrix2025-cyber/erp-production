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
  NotebookTabs,
  School,
  ShieldCheck,
  Users,
  UserRound,
} from "lucide-react";

const Sidebar = () => {
  const user = JSON.parse(localStorage.getItem("user"));

  const dashboardPath =
    user?.role === "superAdmin"
      ? "/super-admin/dashboard"
      : user?.role === "admin"
        ? "/admin/dashboard"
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
    `group flex items-center gap-3 rounded-3xl px-3 py-3 text-sm font-semibold transition duration-200 ${
      isActive
        ? "bg-gradient-to-r from-sky-500/20 via-cyan-300/10 to-sky-500/10 text-white shadow-[inset_0_0_0_1px_rgba(56,189,248,0.35)]"
        : "text-slate-200 hover:bg-slate-900/40 hover:text-white"
    }`;

  const sidebarIconClass =
    "flex h-10 w-10 items-center justify-center rounded-3xl bg-gradient-to-br from-sky-500 to-indigo-600 text-white shadow-[0_18px_40px_-20px_rgba(56,189,248,0.75)]";

  const renderLink = (to, label, Icon) => (
    <li key={to}>
      <NavLink to={to} className={navItemClass}>
        <span className={sidebarIconClass}>
          <Icon size={16} />
        </span>
        <span>{label}</span>
      </NavLink>
    </li>
  );

  return (
    <aside className="h-screen w-80 shrink-0 overflow-hidden border-r border-white/10 bg-slate-950 text-slate-100 shadow-[0_0_40px_-20px_rgba(15,23,42,0.7)]">
      <div className="flex h-full flex-col">
        <div className="border-b border-white/10 p-5">
          <div className="overflow-hidden rounded-[32px] border border-white/10 bg-slate-950/80 p-4 shadow-[0_18px_35px_-20px_rgba(15,23,42,0.9)] backdrop-blur">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-12 w-12 items-center justify-center rounded-3xl bg-gradient-to-br from-sky-500 to-indigo-600 text-white shadow-[0_20px_40px_-24px_rgba(56,189,248,0.75)]">
                <GraduationCap size={22} />
              </div>

              <div>
                <h2 className="text-lg font-semibold text-white">
                  Qodematrix Portal
                </h2>
                <p className="text-xs uppercase tracking-[0.24em] text-slate-400">
                  Professional School Experience
                </p>
              </div>
            </div>

            <div className="rounded-xl border border-white/10 bg-slate-900/80 px-3 py-2 text-xs text-slate-300">
              <span className="font-semibold text-white">{user?.name}</span>
              <span className="ml-2 text-slate-400">
                {roleLabels[user?.role] || "User"}
              </span>
            </div>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto px-4 py-4 [scrollbar-width:thin] [&::-webkit-scrollbar]:w-1.5 [&::-webkit-scrollbar-track]:bg-transparent [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb]:bg-slate-700/70">
          <div className="space-y-5">
            <div className="space-y-2">
              <p className="px-3 text-[11px] font-semibold tracking-[0.28em] text-slate-400 uppercase">
                Overview
              </p>

              <ul className="space-y-1">
                {renderLink(dashboardPath, "Dashboard", LayoutDashboard)}
                {renderLink("/profile", "My Profile", UserRound)}
              </ul>
            </div>

            {user?.role === "superAdmin" && (
              <div className="space-y-2">
                <p className="px-3 text-[11px] font-semibold tracking-[0.28em] text-slate-400 uppercase">
                  Administration
                </p>
                <ul className="space-y-1">
                  {renderLink("/schools", "Schools", Building2)}
                  {renderLink("/admins", "Admins", ShieldCheck)}
                </ul>
              </div>
            )}

            {user?.role === "admin" && (
              <>
                <div className="space-y-2">
                  <p className="px-3 text-[11px] font-semibold tracking-[0.28em] text-slate-400 uppercase">
                    People
                  </p>
                  <ul className="space-y-1">
                    {renderLink("/teachers", "Teachers", GraduationCap)}
                    {renderLink("/students", "Students", Users)}
                    {renderLink("/parents", "Parents", UserRound)}
                    {renderLink("/classes", "Classes", School)}
                  </ul>
                </div>

                <div className="space-y-2">
                  <p className="px-3 text-[11px] font-semibold tracking-[0.28em] text-slate-400 uppercase">
                    Operations
                  </p>
                  <ul className="space-y-1">
                    {renderLink(
                      "/assign-teacher",
                      "Assign Teacher",
                      GraduationCap,
                    )}
                    {renderLink("/assign-student", "Assign Student", Users)}
                    {renderLink("/link-parent", "Link Parent", UserRound)}
                    {renderLink("/books", "Books", LibraryBig)}
                    {renderLink("/issue-book", "Issue Book", BookOpen)}
                    {renderLink("/issued-books", "Pending Books", BookOpen)}
                    {renderLink("/book-history", "Book History", LibraryBig)}
                    {renderLink("/fees", "Fees", CircleDollarSign)}
                    {renderLink("/notices", "Notice Board", BellRing)}
                  </ul>
                </div>

                <div className="space-y-2">
                  <p className="px-3 text-[11px] font-semibold tracking-[0.28em] text-slate-400 uppercase">
                    Academics
                  </p>
                  <ul className="space-y-1">
                    {renderLink(
                      "/attendance-report",
                      "Attendance Report",
                      CalendarRange,
                    )}
                    {renderLink(
                      "/teacher-attendance",
                      "Teacher Attendance",
                      CalendarRange,
                    )}
                    {renderLink("/leaves", "Leave Management", FileText)}
                    {renderLink("/time-slots", "Time Slots", CalendarRange)}
                    {renderLink("/timetable", "Timetable", CalendarRange)}
                    {renderLink("/subjects", "Subjects", NotebookTabs)}
                    {renderLink("/marks", "Marks", BadgeCheck)}
                    {renderLink(
                      "/result-percentage",
                      "Result Percentage",
                      BadgeCheck,
                    )}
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
                <p className="px-3 text-[11px] font-semibold tracking-[0.28em] text-slate-400 uppercase">
                  Student Portal
                </p>
                <ul className="space-y-1">
                  {renderLink(
                    "/student/report-card",
                    "My Report Card",
                    FileText,
                  )}
                  {renderLink(
                    "/student/attendance",
                    "My Attendance",
                    CalendarRange,
                  )}
                  {renderLink("/student/books", "My Issued Books", BookOpen)}
                  {renderLink("/student/subjects", "My Subjects", NotebookTabs)}
                  {renderLink("/student/fees", "My Fees", CircleDollarSign)}
                  {renderLink("/student/notices", "Notice Board", BellRing)}
                  {renderLink(
                    "/student/timetable",
                    "My Timetable",
                    CalendarRange,
                  )}
                  {renderLink("/student/apply-leave", "Apply Leave", FileText)}
                  {renderLink("/student/my-leaves", "My Leaves", FileText)}
                  {renderLink(
                    "/student/assignments",
                    "Assignments",
                    ClipboardList,
                  )}
                  {renderLink("/student/events", "Events", CalendarCheck2)}
                </ul>
              </div>
            )}

            {user?.role === "teacher" && (
              <div className="space-y-2">
                <p className="px-3 text-[11px] font-semibold tracking-[0.28em] text-slate-400 uppercase">
                  Teacher Workspace
                </p>
                <ul className="space-y-1">
                  {renderLink("/teacher/subjects", "My Subjects", NotebookTabs)}
                  {renderLink(
                    "/teacher/attendance",
                    "Attendance",
                    CalendarRange,
                  )}
                  {renderLink(
                    "/teacher/attendance-records",
                    "Attendance Records",
                    CalendarRange,
                  )}
                  {renderLink("/teacher/marks", "Marks", BadgeCheck)}
                  {renderLink("/teacher/notices", "Notice Board", BellRing)}
                  {renderLink(
                    "/teacher/timetable",
                    "My Timetable",
                    CalendarRange,
                  )}
                  {renderLink("/teacher/apply-leave", "Apply Leave", FileText)}
                  {renderLink("/teacher/my-leaves", "My Leaves", FileText)}
                  {renderLink(
                    "/teacher/assignments",
                    "Assignments",
                    ClipboardList,
                  )}
                  {renderLink("/teacher/events", "Events", CalendarCheck2)}
                  {renderLink(
                    "/teacher-self-attendance",
                    "My Attendance",
                    CalendarRange,
                  )}
                  {renderLink(
                    "/teacher-student-attendance-report",
                    "Student Attendance Report",
                    CalendarRange,
                  )}
                </ul>
              </div>
            )}

            {user?.role === "parent" && (
              <div className="space-y-2">
                <p className="px-3 text-[11px] font-semibold tracking-[0.28em] text-slate-400 uppercase">
                  Parent Access
                </p>
                <ul className="space-y-1">
                  {renderLink("/parent/profile", "Child Profile", UserRound)}
                  {renderLink(
                    "/parent/attendance",
                    "Child Attendance",
                    CalendarRange,
                  )}
                  {renderLink(
                    "/parent/report-card",
                    "Child Report Card",
                    FileText,
                  )}
                  {renderLink("/parent/books", "Child Books", BookOpen)}
                  {renderLink("/parent/fees", "Child Fees", CircleDollarSign)}
                  {renderLink("/parent/notices", "Notice Board", BellRing)}
                  {renderLink(
                    "/parent/timetable",
                    "Child Timetable",
                    CalendarRange,
                  )}
                  {renderLink(
                    "/parent/leaves",
                    "Child Leave History",
                    FileText,
                  )}
                  {renderLink(
                    "/parent/assignments",
                    "Child Assignments",
                    ClipboardList,
                  )}
                  {renderLink("/parent/events", "Child Events", CalendarCheck2)}
                </ul>
              </div>
            )}
          </div>
        </nav>
      </div>
    </aside>
  );
};

export default Sidebar;
