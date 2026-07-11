import { useState, useEffect } from "react";
import axios from "axios";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";

const Marks = () => {
  const [marksRecords, setMarksRecords] = useState([]);
  const [classes, setClasses] = useState([]);
  const [students, setStudents] = useState([]);

  const [selectedClass, setSelectedClass] = useState("");
  const [selectedStudent, setSelectedStudent] = useState("");
  const [examType, setExamType] = useState("");

  const fetchMarks = async () => {
    try {
      const token = localStorage.getItem("token");

      const params = {};

      if (selectedClass) params.classId = selectedClass;
      if (selectedStudent) params.studentId = selectedStudent;
      if (examType) params.examType = examType;

      const res = await axios.get("http://localhost:5000/api/marks/all", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        params,
      });

      setMarksRecords(res.data);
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
    fetchMarks();
  }, []);

  return (
    <div className="flex min-h-screen">
      <Sidebar />

      <div className="flex-1">
        <Navbar />

        <div className="p-6">
          <div className="mb-6">
            <h1 className="text-3xl font-bold">All Marks</h1>

            <p className="text-gray-500 mt-1">
              Total Records: {marksRecords.length}
            </p>
          </div>

          <div className="bg-white rounded-lg shadow p-6 mb-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {/* Class */}

              <select
                value={selectedClass}
                onChange={(e) => {
                  const classId = e.target.value;

                  setSelectedClass(classId);
                  setSelectedStudent("");

                  if (classId) {
                    fetchStudents(classId);
                  } else {
                    setStudents([]); // Clear student dropdown when "All Classes" is selected
                  }
                }}
                className="border rounded-lg p-3"
              >
                <option value="">All Classes</option>

                {classes.map((cls) => (
                  <option key={cls._id} value={cls._id}>
                    {cls.className} - {cls.section}
                  </option>
                ))}
              </select>

              {/* Student */}

              <select
                value={selectedStudent}
                onChange={(e) => setSelectedStudent(e.target.value)}
                className="border rounded-lg p-3"
              >
                <option value="">All Students</option>

                {students.map((student) => (
                  <option key={student._id} value={student._id}>
                    {student.name}
                  </option>
                ))}
              </select>

              {/* Exam */}

              <select
                value={examType}
                onChange={(e) => setExamType(e.target.value)}
                className="border rounded-lg p-3"
              >
                <option value="">All Exams</option>
                <option value="unit-test">Unit Test</option>
                <option value="midterm">Midterm</option>
                <option value="final">Final</option>
              </select>

              {/* Button */}

              <button
                onClick={fetchMarks}
                className="bg-indigo-600 text-white rounded-lg hover:bg-indigo-700"
              >
                Search
              </button>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-4 overflow-x-auto">
            <h2 className="text-xl font-bold pb-4 border-b">Marks Records</h2>

            <table className="w-full">
              <thead>
                <tr className="bg-gray-100">
                  <th className="p-3 text-center">#</th>
                  <th className="p-3 text-center">Student</th>

                  <th className="p-3 text-center">Subject</th>

                  <th className="p-3 text-center">Teacher</th>

                  <th className="p-3 text-center">Class</th>

                  <th className="p-3 text-center">Exam</th>

                  <th className="p-3 text-center">Marks</th>
                </tr>
              </thead>

              <tbody>
                {marksRecords.length > 0 ? (
                  marksRecords.map((item, index) => (
                    <tr key={item._id} className="border-b hover:bg-gray-50">
                      <td className="p-3 text-center font-medium">
                        {index + 1}
                      </td>

                      <td className="p-3 text-center">
                        {item.studentId?.name}
                      </td>

                      <td className="p-3 text-center">
                        {item.subjectId?.subjectName}
                      </td>

                      <td className="p-3 text-center">
                        {item.teacherId?.name}
                      </td>

                      <td className="p-3 text-center">
                        {item.classId?.className} - {item.classId?.section}
                      </td>

                      <td className="p-3 text-center capitalize">
                        {item.examType}
                      </td>

                      <td className="p-3 text-center font-semibold">
                        {item.marksObtained} / {item.maxMarks}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="8" className="p-6 text-center text-gray-500">
                      No marks records found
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

export default Marks;
