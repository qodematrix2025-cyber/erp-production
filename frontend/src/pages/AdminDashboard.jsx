import { useState, useEffect } from "react";
import axios from "axios";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";

const AdminDashboard = () => {
  const [stats, setStats] = useState({});

  const fetchDashboardStats = async () => {
    try {
      const token = localStorage.getItem("token");

      const response = await axios.get(
        "http://localhost:5000/api/dashboard/admin",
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
  return (
    <div className="flex min-h-screen">
      <Sidebar />

      <div className="flex-1">
        <Navbar />

        <div className="p-6">
          <h1 className="text-3xl font-bold mb-6">Admin Dashboard</h1>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="bg-white p-6 rounded-lg shadow">
              <h2 className="text-gray-500">Students</h2>
              <p className="text-3xl font-bold">{stats.totalStudents || 0}</p>
            </div>

            <div className="bg-white p-6 rounded-lg shadow">
              <h2 className="text-gray-500">Teachers</h2>
              <p className="text-3xl font-bold">{stats.totalTeachers || 0}</p>
            </div>

            <div className="bg-white p-6 rounded-lg shadow">
              <h2 className="text-gray-500">Parents</h2>
              <p className="text-3xl font-bold">{stats.totalParents || 0}</p>
            </div>

            <div className="bg-white p-6 rounded-lg shadow">
              <h2 className="text-gray-500">Classes</h2>
              <p className="text-3xl font-bold">{stats.totalClasses || 0}</p>
            </div>

            <div className="bg-white p-6 rounded-lg shadow">
              <h2 className="text-gray-500">Books</h2>
              <p className="text-3xl font-bold">{stats.totalBooks || 0}</p>
            </div>

            <div className="bg-white p-6 rounded-lg shadow">
              <h2 className="text-gray-500">Issued Books</h2>
              <p className="text-3xl font-bold">{stats.issuedBooks || 0}</p>
            </div>

            <div className="bg-white p-6 rounded-lg shadow">
              <h2 className="text-gray-500">Paid Fees</h2>
              <p className="text-3xl font-bold">₹{stats.totalPaidFees || 0}</p>
            </div>

            <div className="bg-white p-6 rounded-lg shadow">
              <h2 className="text-gray-500">Pending Fees</h2>
              <p className="text-3xl font-bold">
                ₹{stats.totalPendingFees || 0}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
