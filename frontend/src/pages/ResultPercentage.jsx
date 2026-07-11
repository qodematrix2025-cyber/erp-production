import { useState, useEffect } from "react";
import axios from "axios";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";

const ResultPercentage = () => {
  const [classes, setClasses] = useState([]);
  const [students, setStudents] = useState([]);

  const [selectedClass, setSelectedClass] = useState("");
  const [studentId, setStudentId] = useState("");
  const [result, setResult] = useState(null);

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

  useEffect(() => {
    fetchClasses();
  }, []);

  const handleGetResult = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.get(
        `http://localhost:5000/api/marks/percentage/${studentId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (!res.data.hasResult) {
        alert(res.data.message);
        setResult(null);
        return;
      }

      setResult(res.data);
    } catch (error) {
      console.log(error);

      alert(error.response?.data?.message || "Something went wrong.");
    }
  };

  return (
    <div className="flex min-h-screen">
      <Sidebar />

      <div className="flex-1">
        <Navbar />

        <div className="p-6">
          <h1 className="text-3xl font-bold mb-6">Result Percentage</h1>
          <div className="bg-white rounded-lg shadow p-6 mb-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Class */}

              <select
                value={selectedClass}
                onChange={(e) => {
                  const classId = e.target.value;

                  setSelectedClass(classId);
                  setStudentId("");

                  if (classId) {
                    fetchStudents(classId);
                  } else {
                    setStudents([]);
                  }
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
                disabled={students.length === 0}
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                className="border rounded-lg p-3"
              >
                <option value="">
                  {students.length === 0
                    ? "No students in this class"
                    : "Select Student"}
                </option>

                {students.map((student) => (
                  <option key={student._id} value={student._id}>
                    {student.name}
                  </option>
                ))}
              </select>

              {/* Button */}

              <button
                onClick={handleGetResult}
                className="bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
              >
                Get Result
              </button>
            </div>
          </div>
          {result && (
            <div className="bg-white rounded-lg shadow p-6">
              <h2 className="text-xl font-bold mb-4 border-b pb-3">
                Result Summary
              </h2>

              <div className="space-y-3">
                <div className="flex justify-between">
                  <span>Total Subjects</span>
                  <span className="font-semibold">{result.totalSubjects}</span>
                </div>

                <div className="flex justify-between">
                  <span>Total Obtained</span>
                  <span className="font-semibold">{result.totalObtained}</span>
                </div>

                <div className="flex justify-between">
                  <span>Total Maximum</span>
                  <span className="font-semibold">{result.totalMaximum}</span>
                </div>

                <div className="flex justify-between">
                  <span>Percentage</span>
                  <span className="font-semibold text-indigo-600">
                    {result.percentage}%
                  </span>
                </div>

                <div className="flex justify-between">
                  <span>Grade</span>
                  <span className="font-bold text-green-600">
                    {result.grade}
                  </span>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ResultPercentage;
