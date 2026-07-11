import { useEffect, useState } from "react";
import axios from "axios";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";

const TeacherSelfAttendance = () => {
  const [attendance, setAttendance] = useState(null);

  const fetchTodayAttendance = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.get(
        "http://localhost:5000/api/attendance/teacher/today",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      setAttendance(res.data.attendance);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchTodayAttendance();
  }, []);

  const handleCheckIn = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.post(
        "http://localhost:5000/api/attendance/teacher/check-in",
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      alert(res.data.message);

      fetchTodayAttendance();
    } catch (error) {
      alert(error.response?.data?.message);
    }
  };

  const handleCheckOut = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.put(
        "http://localhost:5000/api/attendance/teacher/check-out",
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      alert(res.data.message);

      fetchTodayAttendance();
    } catch (error) {
      alert(error.response?.data?.message);
    }
  };

  const workingHours =
    attendance?.checkIn && attendance?.checkOut
      ? (() => {
          const diff =
            new Date(attendance.checkOut) - new Date(attendance.checkIn);

          const hours = Math.floor(diff / (1000 * 60 * 60));
          const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));

          return `${hours}h ${minutes}m`;
        })()
      : attendance?.checkIn
        ? "In Progress"
        : "--";

  return (
    <div className="flex min-h-screen">
      <Sidebar />

      <div className="flex-1">
        <Navbar />

        <div className="p-6">
          <h1 className="text-3xl font-bold">Teacher Attendance</h1>

          <p className="text-gray-500 mb-6">
            {new Date().toLocaleDateString("en-GB", {
              weekday: "long",
              day: "2-digit",
              month: "long",
              year: "numeric",
            })}
          </p>

          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div className="bg-white rounded-lg shadow p-5">
              <h3 className="text-gray-500">Today's Status</h3>

              <p
                className={`text-xl font-bold mt-2 ${
                  attendance?.status === "late"
                    ? "text-yellow-600"
                    : attendance
                      ? "text-green-600"
                      : "text-gray-600"
                }`}
              >
                {attendance
                  ? attendance.status === "late"
                    ? "Late"
                    : "Present"
                  : "Not Checked In"}
              </p>
            </div>

            <div className="bg-white rounded-lg shadow p-5">
              <h3 className="text-gray-500">Check In</h3>

              <p className="text-xl font-bold mt-2">
                {attendance?.checkIn
                  ? new Date(attendance.checkIn).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })
                  : "--"}
              </p>
            </div>

            <div className="bg-white rounded-lg shadow p-5">
              <h3 className="text-gray-500">Check Out</h3>

              <p className="text-xl font-bold mt-2">
                {attendance?.checkOut
                  ? new Date(attendance.checkOut).toLocaleTimeString([], {
                      hour: "2-digit",
                      minute: "2-digit",
                    })
                  : "--"}
              </p>
            </div>

            <div className="bg-white rounded-lg shadow p-5">
              <h3 className="text-gray-500">Working Hours</h3>

              <p className="text-xl font-bold mt-2">{workingHours}</p>
            </div>
          </div>

          <div className="bg-white rounded-xl shadow p-8 max-w-xl mx-auto">
            <h2 className="text-2xl font-bold text-center mb-4">
              Today's Attendance
            </h2>

            {!attendance ? (
              <>
                <p className="text-center text-gray-600 mb-8">
                  You haven't marked your attendance today.
                  <br />
                  Click the button below to check in.
                </p>

                <div className="flex justify-center">
                  <button
                    onClick={handleCheckIn}
                    className="w-56 py-3 rounded-lg bg-green-600 hover:bg-green-700 hover:scale-95 transition-all duration-200 text-white font-semibold text-lg"
                  >
                    Check In
                  </button>
                </div>
              </>
            ) : !attendance.checkOut ? (
              <>
                <div className="bg-green-50 border border-green-200 rounded-lg p-4 mb-8 text-center">
                  <p className="text-green-700 font-semibold">
                    ✓ You have successfully checked in.
                  </p>

                  <p className="text-gray-600 mt-2">
                    Don't forget to check out before leaving.
                  </p>
                </div>

                <div className="flex justify-center">
                  <button
                    onClick={handleCheckOut}
                    className="w-56 py-3 rounded-lg bg-red-600 hover:bg-red-700 hover:scale-95 transition-all duration-200 text-white font-semibold text-lg"
                  >
                    Check Out
                  </button>
                </div>
              </>
            ) : (
              <div className="text-center">
                <div className="text-6xl mb-4">✅</div>

                <h3 className="text-2xl font-bold text-green-600">
                  Attendance Completed
                </h3>

                <p className="text-gray-600 mt-2">
                  Your attendance for today has been recorded successfully.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TeacherSelfAttendance;
