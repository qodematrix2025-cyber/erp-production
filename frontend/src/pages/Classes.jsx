import { useState, useEffect } from "react";
import axios from "axios";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";

const Classes = () => {
  const [className, setClassName] = useState("");
  const [section, setSection] = useState("");
  const [classes, setClasses] = useState([]);
  const [editingClassId, setEditingClassId] = useState(null);

  const handleCreateClass = async () => {
    try {
      const token = localStorage.getItem("token");

      const response = await axios.post(
        "http://localhost:5000/api/classes/create",
        {
          className,
          section,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      console.log(response.data);

      fetchClasses();

      setClassName("");
      setSection("");
    } catch (error) {
      console.log(error);
    }
  };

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

  const handleEditClass = (cls) => {
    setEditingClassId(cls._id);

    setClassName(cls.className);
    setSection(cls.section);
  };

  const handleUpdateClass = async () => {
    try {
      const token = localStorage.getItem("token");

      await axios.put(
        `http://localhost:5000/api/classes/${editingClassId}`,
        {
          className,
          section,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      fetchClasses();

      setEditingClassId(null);
      setClassName("");
      setSection("");
    } catch (error) {
      console.log(error);
    }
  };

  const handleDeleteClass = async (id) => {
    try {
      const token = localStorage.getItem("token");

      await axios.delete(`http://localhost:5000/api/classes/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      fetchClasses();
    } catch (error) {
      console.log(error);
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
          <h1 className="text-2xl font-bold mb-6">Class Management</h1>

          <form className="bg-white p-6 rounded-lg shadow">
            <div className="mb-4">
              <label>Class Name</label>

              <input
                type="text"
                value={className}
                onChange={(e) => setClassName(e.target.value)}
                className="w-full border p-2 rounded"
              />
            </div>

            <div className="mb-4">
              <label>Section</label>

              <input
                type="text"
                value={section}
                onChange={(e) => setSection(e.target.value)}
                className="w-full border p-2 rounded"
              />
            </div>

            <button
              type="button"
              onClick={editingClassId ? handleUpdateClass : handleCreateClass}
              className="bg-indigo-600 text-white px-4 py-2 rounded"
            >
              {editingClassId ? "Update Class" : "Create Class"}
            </button>
          </form>

          <div className="mt-6">
            <h2 className="text-xl font-bold mb-4">All Classes</h2>

            {classes.map((cls) => (
              <div key={cls._id} className="bg-white p-4 rounded shadow mb-3">
                <h3 className="font-bold">
                  {cls.className} - {cls.section}
                </h3>
                <button
                  onClick={() => handleEditClass(cls)}
                  className="bg-yellow-500 text-white px-3 py-1 rounded mt-2 mr-2"
                >
                  Edit
                </button>

                <button
                  onClick={() => handleDeleteClass(cls._id)}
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

export default Classes;
