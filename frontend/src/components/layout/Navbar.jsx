import { Bell, LogOut, Search, ShieldCheck, Menu, School, UserRound } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import Sidebar from "./Sidebar";
import { useLocation, useNavigate } from "react-router-dom";

const Navbar = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const [showMobile, setShowMobile] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [isMobileHeaderVisible, setIsMobileHeaderVisible] = useState(true);
  const [isMobileViewport, setIsMobileViewport] = useState(false);
  const [schoolName, setSchoolName] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [showSearchResults, setShowSearchResults] = useState(false);
  const headerRef = useRef(null);

  const user =
    JSON.parse(sessionStorage.getItem("user") || "null") || {};

  const roleLabels = {
    superAdmin: "Super Admin",
    admin: "Admin",
    teacher: "Teacher",
    student: "Student",
    parent: "Parent",
  };

  const searchItemsByRole = {
    superAdmin: [
      ["Dashboard", "/super-admin/dashboard"],
      ["My Profile", "/profile"],
      ["Schools", "/schools"],
      ["Admins", "/admins"],
    ],
    admin: [
      ["Dashboard", "/admin/dashboard"],
      ["My Profile", "/profile"],
      ["Teachers", "/teachers"],
      ["Students", "/students"],
      ["Parents", "/parents"],
      ["Classes", "/classes"],
      ["Assign Teacher", "/assign-teacher"],
      ["Assign Student", "/assign-student"],
      ["Assign Roll No", "/assign-roll-no"],
      ["Link Parent", "/link-parent"],
      ["Books", "/books"],
      ["Issue Book", "/issue-book"],
      ["Pending Books", "/issued-books"],
      ["Book History", "/book-history"],
      ["Fees", "/fees"],
      ["Notice Board", "/notices"],
      ["Attendance Report", "/attendance-report"],
      ["Teacher Attendance", "/teacher-attendance"],
      ["Teacher Salaries", "/teacher-salaries"],
      ["Leave Management", "/leaves"],
      ["Time Slots", "/time-slots"],
      ["Timetable", "/timetable"],
      ["Subjects", "/subjects"],
      ["Marks", "/marks"],
      ["Result Percentage", "/result-percentage"],
      ["Class Topper", "/class-topper"],
      ["Report Card", "/report-card"],
      ["Assignments", "/assignments"],
      ["Events", "/events"],
    ],
    teacher: [
      ["Dashboard", "/teacher/dashboard"],
      ["My Profile", "/profile"],
      ["My Subjects", "/teacher/subjects"],
      ["Add Student", "/teacher/add-student"],
      ["Attendance", "/teacher/attendance"],
      ["Attendance Records", "/teacher/attendance-records"],
      ["Marks", "/teacher/marks"],
      ["Notice Board", "/teacher/notices"],
      ["My Timetable", "/teacher/timetable"],
      ["Apply Leave", "/teacher/apply-leave"],
      ["My Leaves", "/teacher/my-leaves"],
      ["Assignments", "/teacher/assignments"],
      ["Events", "/teacher/events"],
    ],
    student: [
      ["Dashboard", "/student/dashboard"],
      ["My Profile", "/profile"],
      ["My Report Card", "/student/report-card"],
      ["My Attendance", "/student/attendance"],
      ["My Issued Books", "/student/books"],
      ["My Subjects", "/student/subjects"],
      ["My Fees", "/student/fees"],
      ["Notice Board", "/student/notices"],
      ["My Timetable", "/student/timetable"],
      ["Apply Leave", "/student/apply-leave"],
      ["My Leaves", "/student/my-leaves"],
      ["Assignments", "/student/assignments"],
      ["Events", "/student/events"],
    ],
    parent: [
      ["Dashboard", "/parent/dashboard"],
      ["My Profile", "/profile"],
      ["Child Report Card", "/parent/report-card"],
      ["Child Attendance", "/parent/attendance"],
      ["Child Books", "/parent/books"],
      ["Child Fees", "/parent/fees"],
      ["Notice Board", "/parent/notices"],
      ["Child Timetable", "/parent/timetable"],
      ["Child Leaves", "/parent/leaves"],
      ["Assignments", "/parent/assignments"],
      ["Events", "/parent/events"],
    ],
  };

  const searchItems = searchItemsByRole[user?.role] || [];
  const filteredSearchItems = searchItems
    .filter(([label, path]) => {
      const query = searchQuery.trim().toLowerCase();
      return query && `${label} ${path}`.toLowerCase().includes(query);
    })
    .slice(0, 6);

  const handleSearchSubmit = (event) => {
    event.preventDefault();
    const firstResult = filteredSearchItems[0];

    if (firstResult) {
      setSearchQuery("");
      setShowSearchResults(false);
      navigate(firstResult[1]);
    }
  };

  const renderSearch = (wrapperClass, inputClass) => (
    <div className={`relative ${wrapperClass}`}>
      <form onSubmit={handleSearchSubmit}>
        <Search
          size={18}
          className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
        />
        <input
          type="search"
          placeholder="Search the portal"
          value={searchQuery}
          onChange={(event) => {
            setSearchQuery(event.target.value);
            setShowSearchResults(true);
          }}
          onFocus={() => setShowSearchResults(true)}
          aria-label="Search the portal"
          className={inputClass}
        />
      </form>

      {showSearchResults && searchQuery.trim() && (
        <div className="absolute left-0 right-0 top-13 z-120 overflow-hidden rounded-xl border border-slate-200 bg-white p-1.5 shadow-[0_20px_45px_-25px_rgba(15,23,42,0.7)]">
          {filteredSearchItems.length > 0 ? (
            filteredSearchItems.map(([label, path]) => (
              <button
                key={path}
                type="button"
                className="block w-full rounded-lg px-3 py-2 text-left text-sm font-medium text-slate-700 transition hover:bg-cyan-50 hover:text-cyan-700"
                onClick={() => {
                  setSearchQuery("");
                  setShowSearchResults(false);
                  navigate(path);
                }}
              >
                {label}
              </button>
            ))
          ) : (
            <p className="px-3 py-2 text-sm text-slate-500">No matching pages</p>
          )}
        </div>
      )}
    </div>
  );

  const handleLogout = () => {
    sessionStorage.removeItem("token");
    sessionStorage.removeItem("user");
    navigate("/");
  };

  useEffect(() => {
    setShowMobile(false);
    setShowNotifications(false);
    setSearchQuery("");
    setShowSearchResults(false);
  }, [location.pathname]);

  useEffect(() => {
    const fetchSchoolName = async () => {
      const token = sessionStorage.getItem("token");
      if (!token) return;

      try {
        const response = await fetch("/api/auth/me", {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (!response.ok) return;

        const profile = await response.json();
        setSchoolName(profile.schoolId?.schoolName || "");
      } catch {
        setSchoolName("");
      }
    };

    fetchSchoolName();
  }, []);

  useEffect(() => {
    const updateViewport = () => {
      setIsMobileViewport(window.innerWidth < 1024);
    };

    updateViewport();

    window.addEventListener("resize", updateViewport);

    return () => {
      window.removeEventListener("resize", updateViewport);
    };
  }, []);

  useEffect(() => {
    const onScroll = () => {
      if (!isMobileViewport) {
        setIsMobileHeaderVisible(true);
        return;
      }

      setIsMobileHeaderVisible(window.scrollY < 50);
    };

    onScroll();

    window.addEventListener("scroll", onScroll, {
      passive: true,
    });

    return () => {
      window.removeEventListener("scroll", onScroll);
    };
  }, [isMobileViewport]);

  useEffect(() => {
    const header = headerRef.current;
    if (!header) return;

    const updateHeaderHeight = () => {
      document.documentElement.style.setProperty(
        "--navbar-height",
        `${header.getBoundingClientRect().height}px`,
      );
    };

    updateHeaderHeight();
    const observer = new ResizeObserver(updateHeaderHeight);
    observer.observe(header);

    return () => observer.disconnect();
  }, []);

  const buttonClass =
    "inline-flex h-10 shrink-0 items-center justify-center gap-2 " +
    "rounded-xl border border-rose-400/70 bg-linear-to-r from-rose-500 to-orange-500 " +
    "px-3 text-sm font-semibold text-white sm:h-12 sm:px-5 " +
    "shadow-[0_12px_24px_-16px_rgba(244,63,94,0.8)] " +
    "transition duration-200 hover:-translate-y-0.5 hover:from-rose-600 hover:to-orange-600";

  return (
    <>
      <header
        ref={headerRef}
        className={
          "w-full border-b border-cyan-200/70 bg-linear-to-r from-white via-cyan-50 to-indigo-50 px-4 py-3 " +
          "shadow-[0_8px_30px_-22px_rgba(14,116,144,0.5)] backdrop-blur-xl transition-all duration-300 md:px-6 " +
          (isMobileViewport && !isMobileHeaderVisible
            ? "mobile-header-hidden"
            : "mobile-header-visible")
        }
        style={{
          position: isMobileViewport ? "sticky" : "fixed",
          top: 0,
          left: 0,
          right: 0,
          zIndex: 90,
        }}
      >
        <div className="mx-auto w-full max-w-400">

          {/* =========================
              TOP ROW
          ========================== */}
          <div className="flex min-w-0 items-center gap-3 lg:gap-6">

            {/* Mobile Menu */}
            <button
              type="button"
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-900 text-white shadow-sm transition hover:bg-slate-800 lg:hidden"
              onClick={() => setShowMobile(true)}
              aria-label="Open menu"
            >
              <Menu size={20} />
            </button>

            {/* School logo */}
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white shadow-sm ring-1 ring-slate-200 sm:h-12 sm:w-12 sm:rounded-2xl">
              <img
                src="/logo.png"
                alt="QodeMatrix Logo"
                className="h-10 w-10 rounded-xl object-cover sm:h-12 sm:w-12 sm:rounded-2xl"
              />
            </div>

            {/* User Info */}
            <div className="min-w-0 flex-1">
              <h1 className="inline-flex max-w-full items-center gap-1.5 rounded-xl border border-cyan-200 bg-linear-to-r from-cyan-100 via-sky-50 to-indigo-100 px-2.5 py-1.5 text-sm font-extrabold tracking-tight text-slate-900 shadow-sm sm:gap-2 sm:rounded-2xl sm:px-3 sm:py-2 sm:text-lg md:text-xl">
                <School size={17} className="shrink-0 text-cyan-600 sm:h-4.75 sm:w-4.75" />
                <span className="truncate">
                {schoolName || (user?.role === "superAdmin" ? "All Schools" : "School Dashboard")}
                </span>
              </h1>
              <div className="mt-1.5 flex flex-wrap items-center gap-2 text-xs sm:text-sm">

                {/* Role */}
                <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-sky-100 px-2.5 py-1 text-sky-700 shadow-sm">
                  <ShieldCheck size={13} className="text-cyan-600" />
                  {roleLabels[user?.role] || "User"}
                </span>

                {/* Dashboard status */}
                <span className="hidden shrink-0 items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-emerald-700 shadow-sm sm:inline-flex">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />

                  <span className="hidden sm:inline">
                    Live dashboard
                  </span>

                  <span className="sm:hidden">
                    Live
                  </span>
                </span>

              </div>
            </div>

            {/* =========================
                DESKTOP ACTIONS
            ========================== */}
            <div className="hidden min-w-0 shrink-0 items-center gap-3 lg:flex">

              {/* Desktop Search */}
              {renderSearch(
                "hidden w-55 xl:block xl:w-70 2xl:w-[320px]",
                "h-11 w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-4 text-sm text-slate-700 outline-none transition duration-200 placeholder:text-slate-400 focus:border-cyan-400 focus:bg-white focus:ring-2 focus:ring-cyan-100",
              )}

              {/* Desktop Notifications */}
              <div className="relative shrink-0">

                <button
                  type="button"
                  onClick={() =>
                    setShowNotifications((prev) => !prev)
                  }
                  className="relative inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-600 transition hover:border-cyan-300 hover:bg-cyan-50"
                  aria-label="Notifications"
                >
                  <Bell size={18} />

                  <span className="absolute right-2 top-2 h-2.5 w-2.5 rounded-full bg-emerald-500 ring-2 ring-white" />
                </button>

                {showNotifications && (
                  <NotificationPanel
                    onClose={() => setShowNotifications(false)}
                  />
                )}
              </div>

              <div className="flex flex-col items-end gap-1">
                <span className="inline-flex max-w-40 items-center gap-1.5 truncate text-sm font-bold text-slate-800 xl:max-w-56">
                  <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-linear-to-br from-cyan-400 to-indigo-500 text-white shadow-sm"><UserRound size={15} /></span>
                  <span className="truncate">{user?.name || "User"}</span>
                </span>
                <button
                  type="button"
                  onClick={handleLogout}
                  className={buttonClass}
                >
                  <LogOut size={16} />
                  <span>Logout</span>
                </button>
              </div>
            </div>
          </div>

          {/* =========================
              MOBILE / TABLET ACTIONS
          ========================== */}
          <div className="mt-3 flex items-center gap-3 lg:hidden">

            {/* Mobile Search */}
            {renderSearch(
              "min-w-0 flex-1",
              "h-11 w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-11 pr-3 text-sm text-slate-700 outline-none transition placeholder:text-slate-400 focus:border-cyan-400 focus:bg-white focus:ring-2 focus:ring-cyan-100",
            )}

            {/* Mobile Notification */}
            <div className="relative shrink-0">
              <button
                type="button"
                onClick={() =>
                  setShowNotifications((prev) => !prev)
                }
                className="relative inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-slate-200 bg-white text-slate-600 shadow-sm transition hover:-translate-y-0.5 hover:border-cyan-300 hover:bg-cyan-50 hover:text-cyan-700"
                aria-label="Notifications"
                title="Notifications"
              >
                <Bell size={18} />

                <span className="absolute right-2 top-2 h-2.5 w-2.5 rounded-full bg-rose-500 ring-2 ring-white" />
              </button>

              {showNotifications && (
                <NotificationPanel
                  onClose={() => setShowNotifications(false)}
                />
              )}
            </div>

            {/* Mobile account */}
            <div className="flex min-w-0 shrink-0 items-center gap-2 rounded-2xl border border-slate-200/90 bg-white/80 p-1.5 shadow-sm backdrop-blur-sm">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-linear-to-br from-cyan-400 to-indigo-500 text-white shadow-sm ring-2 ring-white">
                <UserRound size={16} />
              </span>
              <span className="hidden min-w-0 max-w-28 flex-col text-left sm:flex sm:max-w-44">
                <span className="truncate text-xs font-extrabold leading-tight text-slate-800 sm:text-sm">
                  {user?.name || "User"}
                </span>
                <span className="mt-0.5 truncate text-[10px] font-semibold uppercase tracking-wide text-slate-400">
                  {roleLabels[user?.role] || "Portal user"}
                </span>
              </span>
              <button
                type="button"
                onClick={handleLogout}
                className="inline-flex h-10 shrink-0 items-center justify-center gap-1.5 rounded-xl border border-rose-400/70 bg-linear-to-r from-rose-500 to-orange-500 px-2.5 text-xs font-bold text-white shadow-[0_10px_20px_-15px_rgba(244,63,94,0.9)] transition hover:-translate-y-0.5 hover:from-rose-600 hover:to-orange-600 sm:px-3 sm:text-sm"
                aria-label="Log out"
                title="Log out"
              >
                <LogOut size={15} />
                <span>Logout</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Desktop Header Spacer */}
      <div
        className={isMobileViewport ? "h-0" : "h-(--navbar-height,60px)"}
        aria-hidden="true"
      />

      {/* Mobile Sidebar */}
      {showMobile && (
        <Sidebar
          mobile={true}
          onClose={() => setShowMobile(false)}
        />
      )}
    </>
  );
};

/* =========================
   Notification Component
========================= */

const NotificationPanel = ({ onClose }) => {
  return (
    <div className="absolute right-0 top-14 z-120 w-80 max-w-[calc(100vw-1.5rem)] rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_24px_80px_-36px_rgba(15,23,42,0.7)]">

      <div className="flex items-center justify-between">
        <p className="text-sm font-semibold text-slate-900">
          Notifications
        </p>

        <button
          type="button"
          onClick={onClose}
          className="rounded-full px-2 py-1 text-xs font-semibold text-slate-500 hover:bg-slate-100 hover:text-slate-900"
        >
          Close
        </button>
      </div>

      <div className="mt-3 space-y-2">

        <div className="rounded-xl bg-slate-50 px-3 py-2">
          <p className="text-xs font-semibold text-slate-900">
            System update
          </p>

          <p className="text-xs text-slate-500">
            Today's dashboard is ready.
          </p>
        </div>

        <div className="rounded-xl bg-slate-50 px-3 py-2">
          <p className="text-xs font-semibold text-slate-900">
            Attendance
          </p>

          <p className="text-xs text-slate-500">
            No pending records.
          </p>
        </div>

      </div>
    </div>
  );
};

export default Navbar;