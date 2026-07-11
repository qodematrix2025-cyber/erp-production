import { useEffect, useState } from "react";
import axios from "axios";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";

const TeacherDashboard = () => {
  const [dashboard, setDashboard] = useState({});

  const user = JSON.parse(localStorage.getItem("user"));

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.get(
        "http://localhost:5000/api/dashboard/teacher",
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

  return (
    <div className="flex min-h-screen">
      <Sidebar />

      <div className="flex-1">
        <Navbar />

        <div className="p-6">
          <h1 className="text-3xl font-bold mb-6">Teacher Dashboard</h1>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white shadow rounded-lg p-5">
              <h2 className="text-gray-500">My Subjects</h2>

              <p className="text-4xl font-bold text-indigo-600">
                {dashboard.totalSubjects}
              </p>
            </div>

            <div className="bg-white shadow rounded-lg p-5">
              <h2 className="text-gray-500">My Classes</h2>

              <p className="text-4xl font-bold text-green-600">
                {dashboard.totalClasses}
              </p>
            </div>

            <div className="bg-white shadow rounded-lg p-5">
              <h2 className="text-gray-500">Attendance Taken</h2>

              <p className="text-4xl font-bold text-orange-600">
                {dashboard.attendanceTaken}
              </p>
            </div>

            <div className="bg-white shadow rounded-lg p-5">
              <h2 className="text-gray-500">Marks Uploaded</h2>

              <p className="text-4xl font-bold text-blue-600">
                {dashboard.marksAdded}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TeacherDashboard;
