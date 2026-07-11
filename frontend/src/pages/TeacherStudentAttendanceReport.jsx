import { useState, useEffect } from "react";
import axios from "axios";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";

const TeacherStudentAttendanceReport = () => {
  const [classes, setClasses] = useState([]);
  const [students, setStudents] = useState([]);

  const [selectedClass, setSelectedClass] = useState("");
  const [studentId, setStudentId] = useState("");

  const [report, setReport] = useState(null);

  const fetchClasses = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.get(
        "http://localhost:5000/api/subjects/teacher-subjects",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const uniqueClasses = [
        ...new Map(
          res.data.subjects.map((item) => [item.classId._id, item.classId]),
        ).values(),
      ];

      setClasses(uniqueClasses);
    } catch (error) {
      console.log(error);
    }
  };

  const fetchStudents = async (classId) => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.get(
        `http://localhost:5000/api/auth/students/class/${classId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      setStudents(res.data);
    } catch (error) {
      console.log(error);
    }
  };

  const handleViewReport = async () => {
    try {
      if (!studentId) {
        return alert("Please select a student");
      }

      const token = localStorage.getItem("token");

      const res = await axios.get(
        `http://localhost:5000/api/attendance/student-subject-report/${studentId}`,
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

  useEffect(() => {
    fetchClasses();
  }, []);
  return (
    <div className="flex min-h-screen">
      <Sidebar />

      <div className="flex-1">
        <Navbar />

        <div className="p-6">
          <h1 className="text-2xl font-bold mb-6">Student Attendance Report</h1>

          {/* Filters */}

          <div className="bg-white rounded-lg shadow p-6 mb-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block mb-2 font-medium">Select Class</label>

                <select
                  value={selectedClass}
                  onChange={(e) => {
                    setSelectedClass(e.target.value);
                    setStudentId("");
                    fetchStudents(e.target.value);
                  }}
                  className="w-full border rounded-lg p-3"
                >
                  <option value="">Select Class</option>

                  {classes.map((cls) => (
                    <option key={cls._id} value={cls._id}>
                      {cls.className} - {cls.section}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block mb-2 font-medium">Select Student</label>

                <select
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                  className="w-full border rounded-lg p-3"
                >
                  <option value="">Select Student</option>

                  {students.map((student) => (
                    <option key={student._id} value={student._id}>
                      {student.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-end">
                <button
                  onClick={handleViewReport}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 hover:scale-95 active:scale-90 transition-all duration-200 text-white py-3 rounded-lg font-semibold"
                >
                  View Report
                </button>
              </div>
            </div>
          </div>

          {/* Student Summary */}

          {report && (
            <div className="bg-white rounded-lg shadow overflow-x-auto">
              <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-6">
                <div className="bg-white rounded-lg shadow p-5">
                  <h3 className="text-gray-500">Student</h3>
                  <p className="text-2xl font-bold mt-2">{report.student}</p>
                </div>

                <div className="bg-white rounded-lg shadow p-5">
                  <h3 className="text-gray-500">Total Classes</h3>

                  <p className="text-2xl font-bold text-blue-600 mt-2">
                    {report.overall.totalClasses}
                  </p>
                </div>

                <div className="bg-white rounded-lg shadow p-5">
                  <h3 className="text-gray-500">Overall Present</h3>
                  <p className="text-2xl font-bold text-green-600 mt-2">
                    {report.overall.present}
                  </p>
                </div>

                <div className="bg-white rounded-lg shadow p-5">
                  <h3 className="text-gray-500">Overall Absent</h3>
                  <p className="text-2xl font-bold text-red-600 mt-2">
                    {report.overall.absent}
                  </p>
                </div>

                <div className="bg-white rounded-lg shadow p-5">
                  <h3 className="text-gray-500">Overall Attendance</h3>
                  <p className="text-2xl font-bold text-indigo-600 mt-2">
                    {report.overall.percentage}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Subject Table */}

          {report && (
            <div className="bg-white rounded-lg shadow overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-100">
                    <th className="p-3 text-center">Subject</th>

                    <th className="p-3 text-center">Present</th>

                    <th className="p-3 text-center">Absent</th>

                    <th className="p-3 text-center">Attendance %</th>
                  </tr>
                </thead>
                <tbody>
                  {report?.subjects?.map((subject) => (
                    <tr key={subject.subjectId} className="border-b">
                      <td className="p-3 text-center">{subject.subjectName}</td>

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
          )}
        </div>
      </div>
    </div>
  );
};

export default TeacherStudentAttendanceReport;
