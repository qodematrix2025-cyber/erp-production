import { useEffect, useState } from "react";
import axios from "axios";
import { Award, BarChart3, BookOpenText, Users } from "lucide-react";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";
import DashboardCard from "../components/cards/DashboardCard";
import ModulePageHeader from "../components/layout/ModulePageHeader";

const StudentDashboard = () => {
  const user = JSON.parse(sessionStorage.getItem("user") || "null") || {};

  const [stats, setStats] = useState({
    subjects: 0,
    attendance: 0,
    books: 0,
    grade: "-",
  });

  async function fetchDashboard() {
    try {
      const token = sessionStorage.getItem("token");

      const res = await axios.get(
        "/api/dashboard/student",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      setStats(res.data);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchDashboard();
  }, []);

  const cards = [
    { title: "My Subjects", count: stats.subjects || 0 },
    { title: "Attendance", count: `${stats.attendance || 0}%` },
    { title: "Issued Books", count: stats.books || 0 },
    { title: "Grade", count: stats.grade || "-" },
  ];

  return (
    <div className="flex min-h-screen bg-slate-100">
      <Sidebar />

      <div className="flex-1">
        <Navbar />

        <main className="bg-[linear-gradient(180deg,#f8fafc_0%,#f1f5f9_100%)] p-4 md:p-6 lg:p-8">
          <ModulePageHeader
            eyebrow="My Overview"
            title="Student Dashboard"
            subtitle="Track your courses, attendance, issued books, and grades in one view."
            icon={BarChart3}
            badgeLabel="Student portal"
            badgeIcon={Award}
          />

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)]">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="text-sm uppercase tracking-[0.24em] text-slate-400">
                  Welcome back
                </p>
                <h2 className="mt-2 text-3xl font-semibold text-slate-900">
                  {user?.name}
                </h2>
              </div>
              <div className="space-y-1 text-right">
                <p className="text-sm text-slate-500">Role</p>
                <p className="text-lg font-semibold text-slate-900">Student</p>
              </div>
            </div>
          </section>

          <section className="mt-6 grid gap-6 lg:grid-cols-4">
            {cards.map((metric) => (
              <DashboardCard
                key={metric.title}
                title={metric.title}
                count={metric.count}
              />
            ))}
          </section>
        </main>
      </div>
    </div>
  );
};

export default StudentDashboard;
