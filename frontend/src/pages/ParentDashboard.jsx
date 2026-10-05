import { useEffect, useState } from "react";
import axios from "axios";
import { Award, BarChart3, BookOpenText, Users } from "lucide-react";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";
import DashboardCard from "../components/cards/DashboardCard";
import ModulePageHeader from "../components/layout/ModulePageHeader";

const ParentDashboard = () => {
  const [dashboard, setDashboard] = useState({});
  const user = JSON.parse(sessionStorage.getItem("user") || "null") || {};

  async function fetchDashboard() {
    try {
      const token = sessionStorage.getItem("token");
      const res = await axios.get(
        "/api/dashboard/parent",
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

  

useEffect(() => {
    fetchDashboard();
  }, []);

  const cards = [
    { title: "Issued Books", count: dashboard.issuedBooks ?? 0 },
    { title: "Attendance %", count: `${dashboard.attendancePercentage ?? 0}%` },
    { title: "Grade", count: dashboard.grade ?? "-" },
    { title: "Active Alerts", count: dashboard.activeAlerts ?? 0 },
  ];

  return (
    <div className="flex min-h-screen bg-slate-100">
      <Sidebar />
      <div className="flex-1">
        <Navbar />
        <main className="bg-[linear-gradient(180deg,#f8fafc_0%,#f1f5f9_100%)] p-4 md:p-6 lg:p-8">
          <ModulePageHeader
            eyebrow="Parent Portal"
            title="Parent Dashboard"
            subtitle="Monitor your child's progress, attendance, events, and library updates in one view."
            icon={Users}
            badgeLabel="Overview"
            badgeIcon={Award}
          />

          <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)]">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
              <div>
                <p className="text-sm uppercase tracking-[0.24em] text-slate-400">
                  Welcome back
                </p>
                <h2 className="mt-2 text-3xl font-semibold text-slate-900">
                  {user?.name || "Parent"}
                </h2>
              </div>
              <div className="space-y-1 text-right">
                <p className="text-sm text-slate-500">Child</p>
                <p className="text-lg font-semibold text-slate-900">
                  {dashboard.childName || "Loading..."}
                </p>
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

export default ParentDashboard;
