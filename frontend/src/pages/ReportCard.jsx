import { useState, useEffect } from "react";
import axios from "axios";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";

const ReportCard = () => {
  const [students, setStudents] = useState([]);
  const [studentId, setStudentId] = useState("");
  const [report, setReport] = useState(null);
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState("");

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

  const handleGetReportCard = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.get(
        `http://localhost:5000/api/marks/report-card/${studentId}`,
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
  return (
    <div className="flex min-h-screen">
      <Sidebar />

      <div className="flex-1">
        <Navbar />

        <div className="p-6">
          <h1 className="text-3xl font-bold mb-6">Report Card</h1>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Class */}

            <select
              value={selectedClass}
              onChange={(e) => {
                setSelectedClass(e.target.value);
                setStudentId("");
                fetchStudents(e.target.value);
              }}
              className="border rounded-lg p-3"
            >
              <option value="">Select Class</option>

              {classes.map((cls) => (
                <option key={cls._id} value={cls._id}>
                  {cls.className} - {cls.section}
                </option>
              ))}
            </select>

            {/* Student */}

            <select
              value={studentId}
              onChange={(e) => setStudentId(e.target.value)}
              disabled={!selectedClass}
              className="border rounded-lg p-3"
            >
              <option value="">Select Student</option>

              {students.map((student) => (
                <option key={student._id} value={student._id}>
                  {student.name}
                </option>
              ))}
            </select>

            <button
              onClick={handleGetReportCard}
              className="bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
            >
              Get Report Card
            </button>
          </div>

          {/* Report Card */}
          {report && (
            <div className="bg-white rounded-lg shadow overflow-hidden">
              <div className="p-6 border-b">
                <h2 className="text-2xl font-bold text-center mb-8">
                  Student Report Card
                </h2>

                <div className="flex justify-between items-start mb-6">
                  {/* Left Side */}

                  <div>
                    <p className="mb-2">
                      <span className="font-semibold">Student :</span>{" "}
                      {report.studentName}
                    </p>

                    <p>
                      <span className="font-semibold">Class :</span>{" "}
                      {report.className} - {report.section}
                    </p>
                  </div>

                  {/* Right Side */}

                  <div className="text-right">
                    <p className="mb-2">
                      <span className="font-semibold">Rank :</span>{" "}
                      {report.rank}
                    </p>

                    <p>
                      <span className="font-semibold">Grade :</span>{" "}
                      <span className="text-green-600 font-bold text-lg">
                        {report.grade}
                      </span>
                    </p>
                  </div>
                </div>
              </div>

              {/* Marks Table */}
              <div className="overflow-x-auto p-6">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gray-100">
                      <th className="p-3 text-center">#</th>

                      <th className="p-3 text-center">Subject</th>

                      <th className="p-3 text-center">Exam</th>

                      <th className="p-3 text-center">Marks</th>
                    </tr>
                  </thead>

                  <tbody>
                    {report.results.map((item, index) => (
                      <tr
                        key={item._id}
                        className="border-b hover:bg-gray-50 transition"
                      >
                        <td className="p-3 text-center">{index + 1}</td>

                        <td className="p-3 text-center">
                          {item.subjectId?.subjectName}
                        </td>

                        <td className="p-3 text-center capitalize">
                          {item.examType}
                        </td>

                        <td className="p-3 text-center font-semibold">
                          {item.marksObtained} / {item.maxMarks}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

                <div className="border-t p-6">
                  <h2 className="text-2xl font-bold mb-6">Result Summary</h2>

                  <div className="grid grid-cols-2 gap-6">
                    <div>
                      <div className="flex justify-between border-b py-2">
                        <span>Total Subjects</span>
                        <span className="font-semibold">
                          {report.totalSubjects}
                        </span>
                      </div>

                      <div className="flex justify-between border-b py-2">
                        <span>Total Obtained</span>
                        <span className="font-semibold">
                          {report.totalObtained}
                        </span>
                      </div>

                      <div className="flex justify-between py-2">
                        <span>Total Maximum</span>
                        <span className="font-semibold">
                          {report.totalMaximum}
                        </span>
                      </div>
                    </div>

                    <div>
                      <div className="flex justify-between border-b py-2">
                        <span>Percentage</span>

                        <span className="font-bold text-indigo-600">
                          {report.percentage}
                        </span>
                      </div>

                      <div className="flex justify-between border-b py-2">
                        <span>Grade</span>

                        <span className="font-bold text-green-600">
                          {report.grade}
                        </span>
                      </div>

                      <div className="flex justify-between py-2">
                        <span>Class Rank</span>

                        <span className="font-bold">{report.rank}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-center mt-8">
                    <button
                      className="bg-green-600 hover:bg-green-700 text-white px-8 py-3 rounded-lg"
                      onClick={() => window.print()}
                    >
                      Print Report Card
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ReportCard;
