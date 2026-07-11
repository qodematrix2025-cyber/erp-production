import { useState, useEffect } from "react";
import axios from "axios";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";

const Students = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [students, setStudents] = useState([]);
  const [editingStudentId, setEditingStudentId] = useState(null);
  const [searchStudent, setSearchStudent] = useState("");
  const [filterClass, setFilterClass] = useState("");
  const [classes, setClasses] = useState([]);

  const handleCreateStudent = async () => {
    try {
      const token = localStorage.getItem("token");

      const response = await axios.post(
        "http://localhost:5000/api/auth/create-student",
        {
          name,
          email,
          password,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      console.log(response.data);

      fetchStudents();

      setName("");
      setEmail("");
      setPassword("");
    } catch (error) {
      console.log(error);
    }
  };

  const fetchStudents = async () => {
    try {
      const token = localStorage.getItem("token");

      const response = await axios.get(
        "http://localhost:5000/api/auth/students",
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
  const handleEditStudent = (student) => {
    setEditingStudentId(student._id);
    setName(student.name);
    setEmail(student.email);
  };

  const handleUpdateStudent = async () => {
    try {
      const token = localStorage.getItem("token");

      await axios.put(
        `http://localhost:5000/api/auth/student/${editingStudentId}`,
        {
          name,
          email,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      fetchStudents();

      setEditingStudentId(null);
      setName("");
      setEmail("");
      setPassword("");
    } catch (error) {
      console.log(error);
    }
  };

  const handleDeleteStudent = async (id) => {
    try {
      const token = localStorage.getItem("token");

      await axios.delete(`http://localhost:5000/api/auth/student/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      fetchStudents();
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchStudents();
    fetchClasses();
  }, []);

  const filteredStudents = students.filter((student) => {
    const matchesName = student.name
      .toLowerCase()
      .includes(searchStudent.toLowerCase());

    const matchesClass =
      filterClass === "" || student.classId?._id === filterClass;

    return matchesName && matchesClass;
  });

  return (
    <div className="flex min-h-screen">
      <Sidebar />

      <div className="flex-1">
        <Navbar />
        <div className="p-6">
          <h1 className="text-2xl font-bold mb-6">Student Management</h1>

          <form className="bg-white p-6 rounded-lg shadow">
            <div className="mb-4">
              <label>Student Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full border p-2 rounded"
              />
            </div>

            <div className="mb-4">
              <label>Email</label>
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full border p-2 rounded"
              />
            </div>

            <div className="mb-4">
              <label>Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full border p-2 rounded"
              />
            </div>

            <button
              type="button"
              onClick={
                editingStudentId ? handleUpdateStudent : handleCreateStudent
              }
              className="bg-indigo-600 text-white px-4 py-2 rounded"
            >
              {editingStudentId ? "Update Student" : "Create Student"}
            </button>
          </form>

          <div className="mt-6">
            <div className="flex justify-end gap-3 mb-4">
              <select
                value={filterClass}
                onChange={(e) => setFilterClass(e.target.value)}
                className="border rounded-lg p-2"
              >
                <option value="">All Classes</option>

                {classes.map((cls) => (
                  <option key={cls._id} value={cls._id}>
                    {cls.className} - {cls.section}
                  </option>
                ))}
              </select>

              <input
                type="text"
                placeholder="Search Student..."
                value={searchStudent}
                onChange={(e) => setSearchStudent(e.target.value)}
                className="border rounded-lg p-2 w-72"
              />
            </div>

            <h2 className="text-xl font-bold mb-4">All Students</h2>
            {filteredStudents.map((student) => (
              <div
                key={student._id}
                className="bg-white p-4 rounded shadow mb-3"
              >
                <h3 className="font-bold">{student.name}</h3>

                <p>{student.email}</p>

                <p>{student.role}</p>

                <button
                  onClick={() => handleEditStudent(student)}
                  className="bg-yellow-500 text-white px-3 py-1 rounded mt-2 mr-2"
                >
                  Edit
                </button>

                <button
                  onClick={() => handleDeleteStudent(student._id)}
                  className="bg-red-500 text-white px-3 py-1 rounded mt-2"
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Students;
