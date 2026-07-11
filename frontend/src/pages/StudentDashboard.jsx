import { useEffect, useState } from "react";
import axios from "axios";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";

const StudentDashboard = () => {
  const user = JSON.parse(localStorage.getItem("user"));

  const [stats, setStats] = useState({
    subjects: 0,
    attendance: 0,
    books: 0,
    grade: "-",
  });

  const fetchDashboard = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.get(
        "http://localhost:5000/api/dashboard/student",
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

  return (
    <div className="flex min-h-screen">
      <Sidebar />

      <div className="flex-1">
        <Navbar />

        <div className="p-6">
          <h1 className="text-2xl font-bold mb-6">Welcome {user?.name}</h1>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white shadow rounded-lg p-5">
              <h2 className="text-gray-500">My Subjects</h2>
              <p className="text-3xl font-bold">{stats.subjects}</p>
            </div>

            <div className="bg-white shadow rounded-lg p-5">
              <h2 className="text-gray-500">Attendance</h2>
              <p className="text-3xl font-bold text-green-600">
                {stats.attendance}%
              </p>
            </div>

            <div className="bg-white shadow rounded-lg p-5">
              <h2 className="text-gray-500">Issued Books</h2>
              <p className="text-3xl font-bold">{stats.books}</p>
            </div>

            <div className="bg-white shadow rounded-lg p-5">
              <h2 className="text-gray-500">Grade</h2>
              <p className="text-3xl font-bold text-blue-600">{stats.grade}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;
