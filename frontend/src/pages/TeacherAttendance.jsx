import { useState, useEffect } from "react";
import axios from "axios";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";

const TeacherAttendance = () => {
  const [subjectId, setSubjectId] = useState("");
  const [classId, setClassId] = useState("");

  const [attendance, setAttendance] = useState([]);
  const [filteredSubjects, setFilteredSubjects] = useState([]);

  const [students, setStudents] = useState([]);
  const [subjects, setSubjects] = useState([]);

  const classes = [
    ...new Map(
      subjects.map((subject) => [subject.classId._id, subject.classId]),
    ).values(),
  ];

  const fetchSubjects = async () => {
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

      setSubjects(res.data.subjects);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchSubjects();
  }, []);

  const fetchStudentsByClass = async (classId) => {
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

      setAttendance(
        res.data.map((student) => ({
          studentId: student._id,
          status: "present",
        })),
      );
    } catch (error) {
      console.log(error);
    }
  };

  const handleMarkAttendance = async () => {
    try {
      const token = localStorage.getItem("token");

      await axios.post(
        "http://localhost:5000/api/attendance/mark",
        {
          classId,
          subjectId,
          attendance,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

     alert("Attendance saved successfully.");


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
          <h1 className="text-2xl font-bold mb-6">Student Attendance</h1>

          <div className="bg-white p-6 rounded-lg shadow">
            <div className="mb-4">
              <label className="block mb-2">Select Class</label>

              <select
                value={classId}
                onChange={(e) => {
                  const selectedClass = e.target.value;

                  setClassId(selectedClass);

                  setSubjectId("");

                  setStudents([]);
                  setAttendance([]);

                  setFilteredSubjects(
                    subjects.filter(
                      (subject) => subject.classId._id === selectedClass,
                    ),
                  );

                  fetchStudentsByClass(selectedClass);
                }}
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

            <div className="mb-4">
              <label className="block mb-2">Select Subject</label>

              <select
                value={subjectId}
                onChange={(e) => setSubjectId(e.target.value)}
                className="w-full border p-2 rounded"
                disabled={!classId}
              >
                <option value="">Select Subject</option>

                {filteredSubjects.map((subject) => (
                  <option key={subject._id} value={subject._id}>
                    {subject.subjectName}
                  </option>
                ))}
              </select>
            </div>

            {students.length > 0 && (
              <div className="flex justify-between items-center mb-4">
                <div className="bg-gray-100 px-3 py-2 rounded-md">
                  <span className="font-medium">Total Students:</span>{" "}
                  {students.length}
                </div>

                <div className="bg-gray-100 px-3 py-2 rounded-md">
                  <span className="font-medium">Date:</span>{" "}
                  {new Date().toLocaleDateString("en-GB", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  })}
                </div>
              </div>
            )}

            {students.length > 0 && (
              <table className="w-full border mb-6">
                <thead>
                  <tr className="bg-gray-100">
                    <th className="p-3 border">Student</th>
                    <th className="p-3 border">Present</th>
                    <th className="p-3 border">Absent</th>
                  </tr>
                </thead>

                <tbody>
                  {students.map((student, index) => (
                    <tr key={student._id}>
                      <td className="p-3 border">{student.name}</td>

                      <td className="border text-center">
                        <input
                          type="radio"
                          name={student._id}
                          checked={attendance[index]?.status === "present"}
                          onChange={() => {
                            const updated = [...attendance];
                            updated[index].status = "present";
                            setAttendance(updated);
                          }}
                        />
                      </td>

                      <td className="border text-center">
                        <input
                          type="radio"
                          name={student._id}
                          checked={attendance[index]?.status === "absent"}
                          onChange={() => {
                            const updated = [...attendance];
                            updated[index].status = "absent";
                            setAttendance(updated);
                          }}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}

            {classId && subjectId && students.length === 0 && (
              <div className="mb-6 rounded-lg border border-gray-200 bg-gray-50 p-6 text-center">
                <p className="text-gray-500">
                  No students found for this class.
                </p>
              </div>
            )}

            <button
              onClick={handleMarkAttendance}
              disabled={!classId || !subjectId || students.length === 0}
              className={`px-4 py-2 rounded text-white ${
                !classId || !subjectId || students.length === 0
                  ? "bg-gray-400 cursor-not-allowed"
                  : "bg-indigo-600 hover:bg-indigo-700"
              }`}
            >
              Save Attendance
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TeacherAttendance;
