import { useState, useEffect } from "react";
import axios from "axios";
import { BarChart3, ShieldCheck, UserPlus } from "lucide-react";
import { useNavigate } from "react-router-dom";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";
import DashboardCard from "../components/cards/DashboardCard";
import ModulePageHeader from "../components/layout/ModulePageHeader";

const AdminDashboard = () => {
  const [stats, setStats] = useState({});
  const navigate = useNavigate();

  async function fetchDashboardStats() {
    try {
      const token = sessionStorage.getItem("token");

      const response = await axios.get(
        "/api/dashboard/admin",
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
    fetchDashboardStats();
  }, []);

  const metrics = [
    { title: "Students", count: stats.totalStudents || 0 },
    { title: "Teachers", count: stats.totalTeachers || 0 },
    { title: "Parents", count: stats.totalParents || 0 },
    { title: "Classes", count: stats.totalClasses || 0 },
    { title: "Books", count: stats.totalBooks || 0 },
    { title: "Issued Books", count: stats.issuedBooks || 0 },
    { title: "Paid Fees", count: `₹${stats.totalPaidFees || 0}` },
    { title: "Pending Fees", count: `₹${stats.totalPendingFees || 0}` },
  ];

  return (
    <div className="flex min-h-screen bg-slate-100">
      <Sidebar />

      <div className="flex-1">
        <Navbar />

        <main className="min-h-[calc(100vh-88px)] bg-[linear-gradient(180deg,#eff6ff_0%,#f8fafc_45%,#ffffff_100%)] p-4 md:p-6 lg:p-8">
          <ModulePageHeader
            eyebrow="Administrative overview"
            title="Admin Dashboard"
            subtitle="School performance snapshot across key ERP modules."
            icon={BarChart3}
            badgeLabel="Live overview"
            badgeIcon={ShieldCheck}
          />

          <section className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {metrics.map((metric) => (
              <DashboardCard
                key={metric.title}
                title={metric.title}
                count={metric.count}
              />
            ))}
          </section>

          <section className="mt-6 flex flex-col gap-5 rounded-2xl border border-cyan-200 bg-gradient-to-br from-cyan-50 via-white to-blue-50 p-8 shadow-[0_20px_50px_-24px_rgba(34,197,94,0.15)] transition sm:flex-row sm:items-center sm:justify-between sm:gap-8">
            <div className="flex-1">
              <div className="inline-flex items-center gap-2 rounded-full bg-cyan-100 px-3 py-1.5">
                <div className="h-2 w-2 rounded-full bg-cyan-600"></div>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-cyan-700">Admissions</p>
              </div>
              <h2 className="mt-4 text-2xl font-bold text-slate-900">Register a new student</h2>
              <p className="mt-2 text-sm text-slate-600">Complete the admission form and generate the shared student and parent login. Streamline your enrollment process.</p>
            </div>
            <button
              type="button"
              onClick={() => navigate("/student-admission")}
              className="inline-flex items-center justify-center gap-2.5 rounded-xl bg-gradient-to-r from-cyan-600 to-cyan-700 px-6 py-3.5 text-sm font-semibold text-white shadow-[0_12px_24px_-14px_rgba(6,182,212,0.6)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_16px_32px_-14px_rgba(6,182,212,0.7)] active:translate-y-0"
            >
              <UserPlus size={18} className="stroke-[2.5]" />
              Student Admission
            </button>
          </section>
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;
