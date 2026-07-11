import { useEffect, useState } from "react";
import axios from "axios";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";

const ParentDashboard = () => {
  const [dashboard, setDashboard] = useState({});

  const user = JSON.parse(localStorage.getItem("user"));

  useEffect(() => {
    fetchDashboard();
  }, []);

  const fetchDashboard = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.get(
        "http://localhost:5000/api/dashboard/parent",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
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
          <h1 className="text-3xl font-bold mb-6">
            Welcome {user?.name}
          </h1>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">

            <div className="bg-white shadow rounded-lg p-5">
              <h2 className="text-gray-500">
                Child Name
              </h2>

              <p className="text-2xl font-bold text-indigo-600">
                {dashboard.childName}
              </p>
            </div>

            <div className="bg-white shadow rounded-lg p-5">
              <h2 className="text-gray-500">
                Attendance %
              </h2>

              <p className="text-4xl font-bold text-green-600">
                {dashboard.attendancePercentage}%
              </p>
            </div>

            <div className="bg-white shadow rounded-lg p-5">
              <h2 className="text-gray-500">
                Grade
              </h2>

              <p className="text-4xl font-bold text-orange-600">
                {dashboard.grade}
              </p>
            </div>

            <div className="bg-white shadow rounded-lg p-5">
              <h2 className="text-gray-500">
                Issued Books
              </h2>

              <p className="text-4xl font-bold text-blue-600">
                {dashboard.issuedBooks}
              </p>
            </div>

          </div>
        </div>
      </div>
    </div>
  );
};

export default ParentDashboard;