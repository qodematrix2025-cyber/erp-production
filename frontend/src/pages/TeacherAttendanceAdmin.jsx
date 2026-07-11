import Select from "react-select";
import { useEffect, useState } from "react";
import axios from "axios";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";

const TeacherAttendanceAdmin = () => {
  const [attendance, setAttendance] = useState([]);
  const [teachers, setTeachers] = useState([]);

  const [selectedTeacher, setSelectedTeacher] = useState(null);
  const [selectedDate, setSelectedDate] = useState("");

  const fetchTeachers = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.get("http://localhost:5000/api/auth/teachers", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setTeachers(res.data);
    } catch (error) {
      console.log(error);
    }
  };

  const fetchAttendance = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.get(
        "http://localhost:5000/api/attendance/teachers",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          params: {
            teacherId: selectedTeacher?.value || "",
            date: selectedDate,
          },
        },
      );

      setAttendance(res.data.attendance);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchTeachers();
    fetchAttendance();
  }, []);

  const presentCount = attendance.filter(
    (item) => item.status === "present",
  ).length;

  const lateCount = attendance.filter((item) => item.status === "late").length;

  return (
    <div className="flex min-h-screen">
      <Sidebar />

      <div className="flex-1">
        <Navbar />

        <div className="p-6">
          <h1 className="text-3xl font-bold mb-6">Teacher Attendance</h1>

          {/* Summary */}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="bg-white rounded-lg shadow p-5">
              <h3 className="text-gray-500">Teachers Present Today </h3>
              <p className="text-4xl font-bold text-indigo-600">
                {attendance.length}
              </p>
            </div>

            <div className="bg-white rounded-lg shadow p-5">
              <h3 className="text-gray-500">Present</h3>
              <p className="text-4xl font-bold text-green-600">
                {presentCount}
              </p>
            </div>

            <div className="bg-white rounded-lg shadow p-5">
              <h3 className="text-gray-500">Late</h3>
              <p className="text-4xl font-bold text-yellow-600">{lateCount}</p>
            </div>
          </div>

          {/* Filters */}

          <div className="bg-white rounded-lg shadow p-6 mb-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <Select
                options={[
                  { value: "", label: "All Teachers" },
                  ...teachers.map((teacher) => ({
                    value: teacher._id,
                    label: `${teacher.name} (${teacher.email})`,
                  })),
                ]}
                value={selectedTeacher}
                onChange={(selected) => setSelectedTeacher(selected)}
                placeholder="Search Teacher..."
                isSearchable
                className="mb-4"
              />

              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="border rounded-lg p-3"
              />

              <button
                onClick={fetchAttendance}
                className="bg-indigo-600 hover:bg-indigo-700 hover:scale-95 transition-all duration-200 text-white rounded-lg font-semibold"
              >
                Search
              </button>
            </div>
          </div>

          {/* Table */}

          <div className="bg-white rounded-lg shadow overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-100">
                  <th className="p-3 text-center">Teacher</th>

                  <th className="p-3 text-center">Status</th>

                  <th className="p-3 text-center">Check In</th>

                  <th className="p-3 text-center">Check Out</th>

                  <th className="p-3 text-center">Working Hours</th>

                  <th className="p-3 text-center">Date</th>
                </tr>
              </thead>

              <tbody>
                {attendance.map((record) => {
                  const workingHours =
                    record.checkIn && record.checkOut
                      ? (() => {
                          const diff =
                            new Date(record.checkOut) -
                            new Date(record.checkIn);

                          const h = Math.floor(diff / (1000 * 60 * 60));

                          const m = Math.floor(
                            (diff % (1000 * 60 * 60)) / (1000 * 60),
                          );

                          return `${h}h ${m}m`;
                        })()
                      : "--";

                  return (
                    <tr key={record._id} className="border-b">
                      <td className="p-3 text-center">
                        {record.teacherId?.name}
                      </td>

                      <td className="p-3 text-center">
                        <span
                          className={`px-3 py-1 rounded-full text-sm font-semibold ${
                            record.status === "late"
                              ? "bg-yellow-100 text-yellow-700"
                              : "bg-green-100 text-green-700"
                          }`}
                        >
                          {record.status === "late" ? "Late" : "Present"}
                        </span>
                      </td>

                      <td className="p-3 text-center">
                        {record.checkIn
                          ? new Date(record.checkIn).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                            })
                          : "--"}
                      </td>

                      <td className="p-3 text-center">
                        {record.checkOut
                          ? new Date(record.checkOut).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                            })
                          : "--"}
                      </td>

                      <td className="p-3 text-center">{workingHours}</td>

                      <td className="p-3 text-center">
                        {new Date(record.date).toLocaleDateString("en-GB", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {attendance.length === 0 && (
              <p className="text-center p-6">No teacher attendance found.</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TeacherAttendanceAdmin;
