import { useState, useEffect } from "react";
import axios from "axios";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";

const Teachers = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [teachers, setTeachers] = useState([]);
  const [editingTeacherId, setEditingTeacherId] = useState(null);
  const [searchTeacher, setSearchTeacher] = useState("");

  const handleCreateTeacher = async () => {
    try {
      const token = localStorage.getItem("token");

      const response = await axios.post(
        "http://localhost:5000/api/auth/create-teacher",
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

      fetchTeachers();

      setName("");
      setEmail("");
      setPassword("");
    } catch (error) {
      console.log(error);
    }
  };

  const fetchTeachers = async () => {
    try {
      const token = localStorage.getItem("token");

      const response = await axios.get(
        "http://localhost:5000/api/auth/teachers",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      setTeachers(response.data);
    } catch (error) {
      console.log(error);
    }
  };

  const handleEditTeacher = (teacher) => {
    setEditingTeacherId(teacher._id);
    setName(teacher.name);
    setEmail(teacher.email);
  };

  const handleUpdateTeacher = async () => {
    try {
      const token = localStorage.getItem("token");

      await axios.put(
        `http://localhost:5000/api/auth/teacher/${editingTeacherId}`,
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

      fetchTeachers();

      setEditingTeacherId(null);
      setName("");
      setEmail("");
      setPassword("");
    } catch (error) {
      console.log(error);
    }
  };

  const handleDeleteTeacher = async (id) => {
    try {
      const token = localStorage.getItem("token");

      await axios.delete(`http://localhost:5000/api/auth/teacher/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      fetchTeachers();
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchTeachers();
  }, []);

  const filteredTeachers = teachers.filter((teacher) =>
    teacher.name.toLowerCase().includes(searchTeacher.toLowerCase()),
  );
  return (
    <div className="flex min-h-screen">
      <Sidebar />

      <div className="flex-1">
        <Navbar />
        <div className="p-6">
          <h1 className="text-2xl font-bold mb-6">Teacher Management</h1>

          <form className="bg-white p-6 rounded-lg shadow">
            <div className="mb-4">
              <label>Teacher Name</label>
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
                editingTeacherId ? handleUpdateTeacher : handleCreateTeacher
              }
              className="bg-indigo-600 text-white px-4 py-2 rounded"
            >
              {editingTeacherId ? "Update Teacher" : "Create Teacher"}
            </button>
          </form>

          <div className="mt-6">

            <div className="flex justify-end mb-4">
  <input
    type="text"
    placeholder="Search Teacher..."
    value={searchTeacher}
    onChange={(e) => setSearchTeacher(e.target.value)}
    className="border rounded-lg p-2 w-72"
  />
</div>

            <h2 className="text-xl font-bold mb-4">All Teachers</h2>

            {filteredTeachers.map((teacher) => (
              <div
                key={teacher._id}
                className="bg-white p-4 rounded shadow mb-3"
              >
                <h3 className="font-bold">{teacher.name}</h3>

                <p>{teacher.email}</p>

                <p>{teacher.role}</p>

                <button
                  onClick={() => handleEditTeacher(teacher)}
                  className="bg-yellow-500 text-white px-3 py-1 rounded mt-2 mr-2"
                >
                  Edit
                </button>

                <button
                  onClick={() => handleDeleteTeacher(teacher._id)}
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

export default Teachers;
