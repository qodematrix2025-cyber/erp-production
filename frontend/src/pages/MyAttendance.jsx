import { useEffect, useState } from "react";
import axios from "axios";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";

const MyAttendance = () => {
  const [attendance, setAttendance] = useState({
    attendanceRecords: [],
  });

  const fetchAttendance = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.get(
        "http://localhost:5000/api/attendance/my-attendance",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      setAttendance(res.data);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchAttendance();
  }, []);

  return (
    <div className="flex min-h-screen">
      <Sidebar />

      <div className="flex-1">
        <Navbar />

        <div className="p-6">
          <h1 className="text-2xl font-bold mb-6">My Attendance</h1>

          {attendance && (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
              <div className="bg-white rounded-lg shadow p-5">
                <h3>Total Classes</h3>
                <p className="text-xl font-bold">{attendance.totalClasses}</p>
              </div>

              <div className="bg-white rounded-lg shadow p-5">
                <h3>Present Classes</h3>
                <p className="text-xl font-bold text-green-600">
                  {attendance.presentClasses}
                </p>
              </div>

              <div className="bg-white rounded-lg shadow p-5">
                <h3>Absent Classes</h3>
                <p className="text-xl font-bold text-red-600">
                  {attendance.absentClasses}
                </p>
              </div>

              <div className="bg-white rounded-lg shadow p-5">
                <h3>Attendance %</h3>
                <p className="text-xl font-bold text-indigo-600">
                  {attendance.attendancePercentage}
                </p>
              </div>
            </div>
          )}

          <h2 className="text-xl font-bold mt-6 mb-4">
            Subject-wise Attendance
          </h2>

          <div className="bg-white rounded shadow overflow-x-auto mb-6">
            <table className="min-w-full">
              <thead>
                <tr className="bg-gray-100">
                  <th className="p-3 text-center">Subject</th>
                  <th className="p-3 text-center">Total Classes</th>
                  <th className="p-3 text-center">Present</th>
                  <th className="p-3 text-center">Absent</th>
                  <th className="p-3 text-center">Attendance %</th>
                </tr>
              </thead>

              <tbody>
                {attendance.subjectAttendance?.map((subject) => (
                  <tr key={subject.subjectId} className="border-b">
                    <td className="p-3 text-center">{subject.subjectName}</td>

                    <td className="p-3 text-center">{subject.totalClasses}</td>

                    <td className="p-3 text-center text-green-600 font-semibold">
                      {subject.present}
                    </td>

                    <td className="p-3 text-center text-red-600 font-semibold">
                      {subject.absent}
                    </td>

                    <td className="p-3 text-center">
                      <span className="bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full">
                        {subject.percentage}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <h2 className="text-xl font-bold mt-6 mb-4">Attendance History</h2>

          <div className="bg-white rounded shadow overflow-x-auto">
            <table className="min-w-full">
              <thead>
                <tr className="bg-gray-100">
                  <th className="p-3 text-center">Date</th>
                  <th className="p-3 text-center">Subject</th>
                  <th className="p-3 text-center">Status</th>
                </tr>
              </thead>

              <tbody>
                {attendance.attendanceRecords?.length > 0 ? (
                  attendance.attendanceRecords.map((item) => (
                    <tr key={item._id} className="border-b hover:bg-gray-50">
                      <td className="p-3 text-center">
                        {new Date(item.date).toLocaleDateString("en-IN")}
                      </td>

                      <td className="p-3 text-center">
                        {item.subjectId?.subjectName || "N/A"}
                      </td>

                      <td className="p-3 text-center">
                        {item.status === "present" ? (
                          <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm font-semibold">
                            Present
                          </span>
                        ) : (
                          <span className="bg-red-100 text-red-700 px-3 py-1 rounded-full text-sm font-semibold">
                            Absent
                          </span>
                        )}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="3" className="p-6 text-center text-gray-500">
                      No Attendance Records Found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MyAttendance;
