import { useState, useEffect } from "react";
import Select from "react-select";
import axios from "axios";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";

const AssignStudent = () => {
  const [classes, setClasses] = useState([]);
  const [students, setStudents] = useState([]);
  const [classId, setClassId] = useState("");
  const [studentId, setStudentId] = useState("");
  const [filterClass, setFilterClass] = useState("");

  const fetchClasses = async () => {
    try {
      const token = localStorage.getItem("token");

      const response = await axios.get(
        "http://localhost:5000/api/classes/classes",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      setClasses(response.data);
    } catch (error) {
      console.log(error);
    }
  };

  const fetchStudents = async () => {
    try {
      const token = localStorage.getItem("token");

      const response = await axios.get(
        "http://localhost:5000/api/auth/students/class-assignment",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      setStudents(response.data);
    } catch (error) {
      console.log(error);
    }
  };

  const handleAssignStudent = async () => {
    try {
      const token = localStorage.getItem("token");

      const response = await axios.put(
        "http://localhost:5000/api/classes/assign-student",
        {
          classId,
          studentId,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      console.log(response.data);
      fetchStudents();

      setClassId("");
      setStudentId("");
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchClasses();
    fetchStudents();
  }, []);

  const filteredStudents = filterClass
    ? students.filter((student) => student.classId?._id === filterClass)
    : students;

  return (
    <div className="flex min-h-screen">
      <Sidebar />

      <div className="flex-1">
        <Navbar />
        <div className="p-6">
          <h1 className="text-2xl font-bold mb-6">
            Assign / Change Student Class
          </h1>

          <form className="bg-white p-6 rounded-lg shadow">
            <div className="mb-4">
              <label>Class</label>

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

            <div className="mb-4">
              <label>Student</label>

              <Select
                options={students.map((student) => ({
                  value: student._id,
                  label: `${student.name} ${
                    student.classId
                      ? `(${student.classId.className}-${student.classId.section})`
                      : "(Not Assigned)"
                  }`,
                }))}
                value={
                  students
                    .filter((student) => student._id === studentId)
                    .map((student) => ({
                      value: student._id,
                      label: `${student.name} ${
                        student.classId
                          ? `(${student.classId.className}-${student.classId.section})`
                          : "(Not Assigned)"
                      }`,
                    }))[0] || null
                }
                onChange={(selected) =>
                  setStudentId(selected ? selected.value : "")
                }
                placeholder="Search Student..."
                isClearable
              />
            </div>

            <button
              type="button"
              onClick={handleAssignStudent}
              className="bg-indigo-600 text-white px-4 py-2 rounded"
            >
              Assign Student
            </button>
          </form>

          <div className="mt-6">
            <div className="flex justify-end mb-4">
              <select
                value={filterClass}
                onChange={(e) => setFilterClass(e.target.value)}
                className="border rounded-lg p-2 w-64"
              >
                <option value="">All Classes</option>

                {classes.map((cls) => (
                  <option key={cls._id} value={cls._id}>
                    {cls.className} - {cls.section}
                  </option>
                ))}
              </select>
            </div>
            <h2 className="text-xl font-bold mb-4">Assigned Students</h2>

            {filteredStudents.map((student) => (
              <div
                key={student._id}
                className="bg-white p-4 rounded shadow mb-3"
              >
                <h3 className="font-bold">{student.name}</h3>

                <p>
                  Class:{" "}
                  {student.classId
                    ? `${student.classId.className} - ${student.classId.section}`
                    : "Not Assigned"}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AssignStudent;
