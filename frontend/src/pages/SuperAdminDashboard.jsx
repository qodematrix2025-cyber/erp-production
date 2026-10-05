import { useState, useEffect } from "react";
import axios from "axios";
import { Building2, Filter, ShieldCheck } from "lucide-react";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";
import DashboardCard from "../components/cards/DashboardCard";
import ModulePageHeader from "../components/layout/ModulePageHeader";

const SuperAdminDashboard = () => {
  const user = JSON.parse(sessionStorage.getItem("user") || "null") || {};
  const initials = user?.name
    ? user.name
        .split(" ")
        .map((part) => part.charAt(0))
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "SA";
  const [avatarError, setAvatarError] = useState(false);
  const [stats, setStats] = useState({});
  const [schools, setSchools] = useState([]);
  const [selectedSchoolId, setSelectedSchoolId] = useState("all");

  async function fetchSchools() {
    try {
      const token = sessionStorage.getItem("token");
      const response = await axios.get("/api/schools", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const schoolList = Array.isArray(response.data)
        ? response.data
        : response.data?.schools || response.data?.data || [];
      setSchools(Array.isArray(schoolList) ? schoolList : []);
    } catch (error) {
      console.log(error);
    }
  }

  async function fetchDashboardStats() {
    try {
      const token = sessionStorage.getItem("token");

      const response = await axios.get(
        `/api/dashboard/super-admin?schoolId=${selectedSchoolId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      setStats(response.data);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchSchools();
    fetchDashboardStats();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (selectedSchoolId !== "all") {
      // eslint-disable-next-line react-hooks/set-state-in-effect
      fetchDashboardStats();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedSchoolId]);

  const isSchoolFiltered = selectedSchoolId !== "all";
  const selectedSchool = schools.find(
    (school) => school._id === selectedSchoolId,
  );
  const studentCount = selectedSchool?.studentCount ?? selectedSchool?.students ?? 0;
  const teacherCount = selectedSchool?.teacherCount ?? selectedSchool?.teachers ?? 0;

  return (
    <div className="flex min-h-screen bg-slate-100">
      <Sidebar />

      <div className="flex-1">
        <Navbar />

        <main className="min-h-[calc(100vh-88px)] bg-[radial-gradient(circle_at_top_left,rgba(56,189,248,0.16),transparent_18%),radial-gradient(circle_at_bottom_right,rgba(139,92,246,0.14),transparent_18%),linear-gradient(180deg,#f8fafc_0%,#eef2ff_50%,#ffffff_100%)] p-4 md:p-6 lg:p-8">
            <ModulePageHeader
            eyebrow="Super Admin"
            title="Enterprise Overview"
            subtitle="Monitor schools, users, and growth activity from a single central dashboard."
            icon={Building2}
            badgeLabel="System Health"
            badgeIcon={ShieldCheck}
          />

          <section className="mb-6 flex flex-col gap-3 rounded-3xl border border-slate-200/80 bg-white/95 p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-5">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.24em] text-slate-400">School filter</p>
              <p className="mt-1 text-sm text-slate-600">View student and teacher totals for one school.</p>
            </div>
            <label className="flex w-full items-center gap-2 sm:max-w-sm">
              <Filter size={18} className="shrink-0 text-sky-600" />
              <select
                value={selectedSchoolId}
                onChange={(event) => setSelectedSchoolId(event.target.value)}
                className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm font-semibold text-slate-700 outline-none transition focus:border-sky-400 focus:bg-white focus:ring-2 focus:ring-sky-100"
              >
                <option value="all">All schools</option>
                {schools.map((school) => {
                  return (
                    <option key={school._id} value={school._id}>
                      {school.schoolName}
                    </option>
                  );
                })}
              </select>
            </label>
          </section>

          {isSchoolFiltered && selectedSchool && (
            <section className="mb-6">
              <div className="mb-4 flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white/95 px-5 py-4 shadow-sm">
                <div>
                  <p className="text-xs font-bold uppercase tracking-[0.24em] text-slate-400">Selected school</p>
                  <h2 className="mt-1 text-xl font-semibold text-slate-900">{selectedSchool.schoolName}</h2>
                </div>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
              <DashboardCard title="Students in school" count={studentCount} />
              <DashboardCard title="Teachers in school" count={teacherCount} />
              </div>
            </section>
          )}

          <section className="grid gap-6 xl:grid-cols-[1.5fr_1fr]">
            <div className="rounded-4xl border border-slate-200/80 bg-white/95 p-6 shadow-[0_24px_60px_-40px_rgba(15,23,42,0.18)]">
              <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
                <div className="max-w-2xl">
                  <p className="text-xs uppercase tracking-[0.28em] text-sky-500">
                    Welcome back
                  </p>
                  <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-900 sm:text-4xl">
                    {user?.name || "Super Admin"}
                  </h2>
                  <p className="mt-3 max-w-xl text-sm leading-6 text-slate-600">
                    Managing the entire district from one secure admin console.
                    Review the latest school health, growth metrics, and user
                    activity in one place.
                  </p>
                </div>

                <div className="flex items-center gap-4 rounded-[30px] border border-slate-200/80 bg-slate-50 px-4 py-4 shadow-sm">
                  <div className="flex h-16 w-16 items-center justify-center rounded-3xl bg-gradient-to-br from-sky-500 to-indigo-600 text-white shadow-[0_18px_40px_-24px_rgba(59,130,246,0.65)]">
                    {(!user?.avatar && !user?.profilePicture) || avatarError ? (
                      <span className="text-xl font-semibold">{initials}</span>
                    ) : (
                      <img
                        src={user.avatar || user.profilePicture}
                        alt={user?.name || "Profile"}
                        className="h-full w-full rounded-3xl object-cover"
                        onError={() => setAvatarError(true)}
                      />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-slate-900">
                      {user?.role || "Super Admin"}
                    </p>
                    <p className="mt-1 text-sm text-slate-500">
                      {user?.email || "admin@schoolerp.com"}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div className="rounded-[28px] border border-slate-200/80 bg-slate-50 p-5">
                  <p className="text-xs uppercase tracking-[0.28em] text-slate-400">
                    Schools online
                  </p>
                  <p className="mt-3 text-3xl font-semibold text-slate-900">
                    {stats.activeSchools || 0} / {stats.totalSchools || 0}
                  </p>
                </div>
                <div className="rounded-[28px] border border-slate-200/80 bg-slate-50 p-5">
                  <p className="text-xs uppercase tracking-[0.28em] text-slate-400">
                    User coverage
                  </p>
                  <p className="mt-3 text-3xl font-semibold text-slate-900">
                    {stats.totalTeachers + stats.totalStudents + stats.totalParents || 0}
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-4xl border border-slate-200/80 bg-gradient-to-br from-slate-50 via-slate-100 to-white p-6 shadow-[0_24px_60px_-40px_rgba(15,23,42,0.14)]">
              <p className="text-xs uppercase tracking-[0.28em] text-slate-400">
                Quick insights
              </p>
              <h2 className="mt-3 text-2xl font-semibold text-slate-900">
                Trusted districtwide control
              </h2>
              <p className="mt-4 text-sm leading-6 text-slate-600">
                Use this overview to spot growth trends, confirm active school
                coverage, and make sure your leadership team has the latest
                system metrics.
              </p>
              <div className="mt-6 space-y-4">
                <div className="rounded-[28px] border border-slate-200/80 bg-white p-5 shadow-sm">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-xs uppercase tracking-[0.28em] text-slate-400">
                        School network
                      </p>
                      <p className="mt-2 text-xl font-semibold text-slate-900">
                        {stats.totalSchools || 0} schools
                      </p>
                    </div>
                    <span className="inline-flex rounded-full bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-700">
                      Healthy
                    </span>
                  </div>
                </div>
                <div className="rounded-[28px] border border-slate-200/80 bg-white p-5 shadow-sm">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-xs uppercase tracking-[0.28em] text-slate-400">
                        Active users
                      </p>
                      <p className="mt-2 text-xl font-semibold text-slate-900">
                        {stats.totalTeachers + stats.totalStudents + stats.totalParents || 0}
                      </p>
                    </div>
                    <span className="inline-flex rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">
                      Engaged
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
};

export default SuperAdminDashboard;
