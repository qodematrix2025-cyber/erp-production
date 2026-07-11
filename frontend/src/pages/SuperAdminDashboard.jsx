import { useState, useEffect } from "react";
import axios from "axios";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";
import DashboardCard from "../components/cards/DashboardCard";

const SuperAdminDashboard = () => {
  const [stats, setStats] = useState({});

  const fetchDashboardStats = async () => {
    try {
      const token = localStorage.getItem("token");

      const response = await axios.get(
        "http://localhost:5000/api/dashboard/super-admin",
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

  const cards = [
    {
      title: "Total Schools",
      count: stats.totalSchools || 0,
    },
    {
      title: "Active Schools",
      count: stats.activeSchools || 0,
    },
    {
      title: "Total Admins",
      count: stats.totalAdmins || 0,
    },
    {
      title: "Total Teachers",
      count: stats.totalTeachers || 0,
    },
    {
      title: "Total Students",
      count: stats.totalStudents || 0,
    },
    {
      title: "Total Parents",
      count: stats.totalParents || 0,
    },
  ];

  return (
    <div className="flex min-h-screen">
      <Sidebar />

      <div className="flex-1">
        <Navbar />

        <div className="p-6">
          <h1 className="text-3xl font-bold mb-6">Super Admin Dashboard</h1>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {cards.map((card) => (
              <DashboardCard
                key={card.title}
                title={card.title}
                count={card.count}
              />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default SuperAdminDashboard;
