import { useState, useEffect } from "react";
import axios from "axios";
import { BarChart3, ShieldCheck } from "lucide-react";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";
import DashboardCard from "../components/cards/DashboardCard";
import ModulePageHeader from "../components/layout/ModulePageHeader";

const AdminDashboard = () => {
  const [stats, setStats] = useState({});

  const fetchDashboardStats = async () => {
    try {
      const token = localStorage.getItem("token");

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
        </main>
      </div>
    </div>
  );
};

export default AdminDashboard;
