import { useEffect, useState } from "react";
import axios from "axios";
import { Award, BarChart3, ClipboardList } from "lucide-react";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";
import DashboardCard from "../components/cards/DashboardCard";
import ModulePageHeader from "../components/layout/ModulePageHeader";

const TeacherDashboard = () => {
  const user = JSON.parse(localStorage.getItem("user"));
  const initials = user?.name
    ? user.name
        .split(" ")
        .map((part) => part.charAt(0))
        .join("")
        .slice(0, 2)
        .toUpperCase()
    : "TD";
  const [avatarError, setAvatarError] = useState(false);
  const [dashboard, setDashboard] = useState({});

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.get(
        "/api/dashboard/teacher",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      setDashboard(res.data);
    } catch (error) {
      console.log(error);
    }
  };

  const cards = [
    { title: "My Subjects", count: dashboard.totalSubjects || 0 },
    { title: "My Classes", count: dashboard.totalClasses || 0 },
    { title: "Attendance Taken", count: dashboard.attendanceTaken || 0 },
    { title: "Marks Uploaded", count: dashboard.marksAdded || 0 },
  ];

  return (
    <div className="flex min-h-screen bg-slate-100">
      <Sidebar />

      <div className="flex-1">
        <Navbar />

        <main className="bg-[linear-gradient(180deg,#f8fafc_0%,#f1f5f9_100%)] p-4 md:p-6 lg:p-8">
          <ModulePageHeader
            eyebrow="Teacher Portal"
            title={`Welcome back${user?.name ? `, ${user.name.split(" ")[0]}` : ""}`}
            subtitle="Keep your classroom on track with assignments, attendance and performance insights."
            icon={BarChart3}
            badgeLabel="Ready"
            badgeIcon={ClipboardList}
          />

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.35)]">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
              <div>
                <p className="text-sm uppercase tracking-[0.24em] text-slate-400">
                  Welcome back
                </p>
                <h2 className="mt-2 text-3xl font-semibold text-slate-900">
                  {user?.name || "Teacher"}
                </h2>
                <p className="mt-2 text-sm text-slate-500">
                  Access your classroom dashboard and daily teaching summary.
                </p>
              </div>
              <div className="flex items-center gap-3 rounded-3xl border border-slate-200 bg-slate-50 px-4 py-3 shadow-sm">
                <div className="relative flex h-14 w-14 items-center justify-center overflow-hidden rounded-2xl bg-gradient-to-br from-slate-900 to-slate-700 text-white shadow-sm">
                  {user?.avatar || user?.profilePicture ? (
                    <img
                      src={user.avatar || user.profilePicture}
                      alt={user?.name || "Profile"}
                      className="h-full w-full object-cover"
                      onError={() => setAvatarError(true)}
                    />
                  ) : null}
                  {(!user?.avatar && !user?.profilePicture) || avatarError ? (
                    <span className="text-lg font-semibold">{initials}</span>
                  ) : null}
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    {user?.role || "Teacher"}
                  </p>
                  <p className="text-sm text-slate-500">
                    {user?.email || "teacher@schoolerp.com"}
                  </p>
                </div>
              </div>
            </div>
          </section>

          <section className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {cards.map((metric) => (
              <DashboardCard
                key={metric.title}
                title={metric.title}
                count={metric.count}
              />
            ))}
          </section>

          <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.35)]">
            <p className="text-xs uppercase tracking-[0.24em] text-slate-400">
              Today's priorities
            </p>
            <h2 className="mt-3 text-xl font-semibold text-slate-900">
              Focus on classroom momentum
            </h2>
            <p className="mt-4 text-sm leading-6 text-slate-600">
              Review attendance and grading progress to make sure your students stay engaged and on schedule.
            </p>
            <div className="mt-6 grid gap-3 md:grid-cols-2">
              <div className="rounded-2xl bg-slate-50 p-4">
                <p className="text-sm text-slate-500">Pending attendance</p>
                <p className="mt-2 text-lg font-semibold text-slate-900">
                  {dashboard.attendancePending || 0}
                </p>
              </div>
              <div className="rounded-2xl bg-slate-50 p-4">
                <p className="text-sm text-slate-500">Pending grading</p>
                <p className="mt-2 text-lg font-semibold text-slate-900">
                  {dashboard.pendingMarks || 0}
                </p>
              </div>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
};

export default TeacherDashboard;
