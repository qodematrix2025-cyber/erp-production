import { useEffect, useState } from "react";
import axios from "axios";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";

const ParentAttendance = () => {
  const [attendance, setAttendance] = useState([]);
  const [subjectAttendance, setSubjectAttendance] = useState([]);

  const [summary, setSummary] = useState({
    attendancePercentage: 0,
    totalClasses: 0,
    present: 0,
    absent: 0,
  });

  useEffect(() => {
    fetchAttendance();
  }, []);

  const fetchAttendance = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.get(
        "http://localhost:5000/api/parents/attendance",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      setAttendance(res.data.attendance);

      setSubjectAttendance(res.data.subjectAttendance);

      setSummary({
        attendancePercentage: res.data.attendancePercentage,
        totalClasses: res.data.totalClasses,
        present: res.data.present,
        absent: res.data.absent,
      });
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
          <h1 className="text-3xl font-bold mb-6">Child Attendance</h1>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            <div className="bg-white rounded-lg shadow p-5">
              <h3>Total Classes</h3>

              <p className="text-3xl font-bold text-indigo-600">
                {summary.totalClasses}
              </p>
            </div>

            <div className="bg-white rounded-lg shadow p-5">
              <h3>Present Classes</h3>

              <p className="text-3xl font-bold text-green-600">
                {summary.present}
              </p>
            </div>

            <div className="bg-white rounded-lg shadow p-5">
              <h3>Absent Classes</h3>

              <p className="text-3xl font-bold text-red-600">
                {summary.absent}
              </p>
            </div>

            <div className="bg-white rounded-lg shadow p-5">
              <h3>Attendance %</h3>

              <p className="text-3xl font-bold text-indigo-600">
                {summary.attendancePercentage}%
              </p>
            </div>
          </div>

          <h2 className="text-2xl font-bold mb-4">Subject-wise Attendance</h2>

          <div className="bg-white rounded-lg shadow overflow-x-auto mb-6">
            <table className="w-full">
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
                {subjectAttendance.length > 0 ? (
                  subjectAttendance.map((subject) => (
                    <tr key={subject.subjectId} className="border-b">
                      <td className="p-3 text-center">{subject.subjectName}</td>

                      <td className="p-3 text-center">
                        {subject.totalClasses}
                      </td>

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
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" className="text-center p-6 text-gray-500">
                      No Subject Attendance Found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <h2 className="text-2xl font-bold mb-4">Attendance History</h2>
          <div className="bg-white rounded-lg shadow overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-100">
                  <th className="p-3 text-center">Date</th>
                  <th className="p-3 text-center">Subject</th>
                  <th className="p-3 text-center">Teacher</th>
                  <th className="p-3 text-center">Status</th>
                </tr>
              </thead>

              <tbody>
                {attendance.map((item) => (
                  <tr key={item._id} className="border-b">
                    <td className="p-3 text-center">
                      {new Date(item.date).toLocaleDateString("en-GB", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>

                    <td className="p-3 text-center text-indigo-600 font-semibold">
                      {item.subjectId?.subjectName}
                    </td>

                    <td className="p-3 text-center">{item.teacherId?.name}</td>

                    <td className="p-3 text-center">
                      <span
                        className={`px-3 py-1 rounded-full text-sm font-semibold ${
                          item.status === "present"
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {item.status === "present" ? "Present" : "Absent"}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {attendance.length === 0 && (
              <p className="text-center py-4">No attendance records found</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ParentAttendance;
