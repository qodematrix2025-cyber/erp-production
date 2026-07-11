import { useState, useEffect } from "react";
import axios from "axios";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";

const AttendanceReport = () => {
  const [classes, setClasses] = useState([]);
  const [classId, setClassId] = useState("");
  const [report, setReport] = useState([]);
  const [selectedReport, setSelectedReport] = useState(null);

  const fetchClasses = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.get("http://localhost:5000/api/classes/classes", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setClasses(res.data);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchClasses();
  }, []);

  const handleGetReport = async () => {
    try {
      if (!classId) {
        return alert("Please select a class");
      }

      const token = localStorage.getItem("token");

      const res = await axios.get(
        `http://localhost:5000/api/attendance/class-report/${classId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      setReport(res.data);
    } catch (error) {
      console.log(error);
      alert(error.response?.data?.message);
    }
  };

  const handleViewDetails = async (studentId) => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.get(
        `http://localhost:5000/api/attendance/student-subject-report/${studentId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      console.log(res.data);
      setSelectedReport(res.data);
    } catch (error) {
      console.log(error);
      alert(error.response?.data?.message);
    }
  };

  return (
    <div className="flex min-h-screen">
      <Sidebar />

      <div className="flex-1">
        <Navbar />

        <div className="p-6">
          <h1 className="text-2xl font-bold mb-6">Class Attendance Report</h1>

          <div className="bg-white p-6 rounded-lg shadow">
            <div className="mb-4">
              <label className="block mb-2 font-medium">Select Class</label>

              <select
                value={classId}
                onChange={(e) => setClassId(e.target.value)}
                className="w-full border p-2 rounded"
              >
                <option value="">Select Class</option>

                {classes.map((cls) => (
                  <option key={cls._id} value={cls._id}>
                    {cls.className} - {cls.section}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="button"
              onClick={handleGetReport}
              className="bg-indigo-600 hover:bg-indigo-700 hover:scale-95 transition-all duration-200 text-white px-4 py-2 rounded"
            >
              View Attendance
            </button>
          </div>

          {report.length > 0 && (
            <div className="bg-white rounded-lg shadow mt-6 overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-100">
                    <th className="p-3 text-center">Student</th>

                    <th className="p-3 text-center">Total Classes</th>

                    <th className="p-3 text-center">Present</th>

                    <th className="p-3 text-center">Absent</th>

                    <th className="p-3 text-center">Attendance %</th>

                    <th className="p-3 text-center">Action</th>
                  </tr>
                </thead>

                <tbody>
                  {report.map((student, index) => (
                    <tr key={index} className="border-b hover:bg-gray-50">
                      <td className="p-3 text-center font-medium">
                        {student.student}
                      </td>

                      <td className="p-3 text-center">
                        {student.totalClasses}
                      </td>

                      <td className="p-3 text-center text-green-600 font-semibold">
                        {student.present}
                      </td>

                      <td className="p-3 text-center text-red-600 font-semibold">
                        {student.absent}
                      </td>

                      <td className="p-3 text-center">
                        <span className="px-3 py-1 rounded-full bg-indigo-100 text-indigo-700 font-semibold">
                          {student.attendancePercentage}
                        </span>
                      </td>

                      <td className="p-3 text-center">
                        <button
                          onClick={() => handleViewDetails(student.studentId)}
                          className="bg-indigo-600 hover:bg-indigo-700 text-white px-3 py-1 rounded"
                        >
                        View 
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {classId && report.length === 0 && (
          <div className="bg-white rounded-lg shadow mt-6 p-8 text-center">
            <p className="text-gray-500">
              No attendance records found for this class.
            </p>
          </div>
        )}

        {selectedReport && (
          <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50">
            <div className="bg-white rounded-lg shadow-xl w-full max-w-5xl p-6">
              <div className="flex justify-between items-center mb-6">
                <div>
                <h2 className="text-2xl font-bold">
                  {selectedReport.student}
                </h2>
                <p className="text-gray-500">Attendance Summary</p>
                </div>

                <button
                  onClick={() => setSelectedReport(null)}
                  className="text-red-600 text-3xl font-bold"
                >
                  ×
                </button>
              </div>

              <h3 className="text-lg font-semibold text-gray-700 mb-4">
                Overall Attendance Summary
              </h3>

              {/* Summary */}

              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 gap-4 mb-6">
               

                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="text-gray-500">Total Classes</p>

                  <h3 className="text-xl font-bold">
                    {selectedReport.overall.totalClasses}
                  </h3>
                </div>

                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="text-gray-500">Overall Present</p>
                  <h3 className="text-xl font-bold text-green-600">
                    {selectedReport.overall.present}
                  </h3>
                </div>

                <div className="bg-gray-50 rounded-lg p-4">
                  <p className="text-gray-500">Overall Absent</p>
                  <h3 className="text-xl font-bold text-red-600">
                    {selectedReport.overall.absent}
                  </h3>
                </div>

                <div className="bg-indigo-50 border border-indigo-200 rounded-lg p-4">
                  <p className="text-gray-500">Final Attendance</p>
                  <h3 className="text-xl font-bold text-indigo-600">
                    {selectedReport.overall.percentage}
                  </h3>
                </div>
              </div>

              {/* Subject Table */}
              <h3 className="text-lg font-semibold text-gray-700 mt-8 mb-4">
                Subject-wise Attendance
              </h3>

              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gray-100">
                      <th className="p-3 text-center">Subject</th>

                      <th className="p-3 text-center">Total Classes</th>

                      <th className="p-3 text-center">Present</th>

                      <th className="p-3 text-center">Absent</th>

                      <th className="p-3 text-center">Percentage</th>
                    </tr>
                  </thead>

                  <tbody>
                    {selectedReport.subjects.map((subject) => (
                      <tr key={subject.subjectId} className="border-b">
                        <td className="p-3 text-center">
                          {subject.subjectName}
                        </td>

                        <td className="p-3 text-center font-semibold">
                          {subject.totalClasses}
                        </td>

                        <td className="p-3 text-center text-green-600 font-semibold">
                          {subject.present}
                        </td>

                        <td className="p-3 text-center text-red-600 font-semibold">
                          {subject.absent}
                        </td>

                        <td className="p-3 text-center">
                          <span className="bg-indigo-100 text-indigo-700 px-3 py-1 rounded-full font-semibold">
                            {subject.percentage}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="flex justify-end mt-6">
                <button
                  onClick={() => setSelectedReport(null)}
                  className="bg-gray-600 hover:bg-gray-700 text-white px-5 py-2 rounded-lg"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AttendanceReport;
