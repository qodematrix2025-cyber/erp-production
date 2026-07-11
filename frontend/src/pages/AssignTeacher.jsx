import { useState, useEffect } from "react";
import Select from "react-select";
import axios from "axios";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";

const AssignTeacher = () => {
  const [classes, setClasses] = useState([]);
  const [teachers, setTeachers] = useState([]);

  const [classId, setClassId] = useState("");
  const [teacherId, setTeacherId] = useState("");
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

  const handleAssignTeacher = async () => {
    try {
      const token = localStorage.getItem("token");

      const response = await axios.put(
        "http://localhost:5000/api/classes/assign-teacher",
        {
          classId,
          teacherId,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      console.log(response.data);
      fetchClasses();

      setClassId("");
      setTeacherId("");
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchClasses();
    fetchTeachers();
  }, []);

  const filteredClasses = filterClass
    ? classes.filter((cls) => cls._id === filterClass)
    : classes;

  return (
    <div className="flex min-h-screen">
      <Sidebar />

      <div className="flex-1">
        <Navbar />
        <div className="p-6">
          <h1 className="text-2xl font-bold mb-6">Assign Teacher To Class</h1>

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
              <label>Teacher</label>

              <Select
                options={teachers.map((teacher) => ({
                  value: teacher._id,
                  label: `${teacher.name} (${teacher.email})`,
                }))}
                value={
                  teachers.find((t) => t._id === teacherId)
                    ? {
                        value: teacherId,
                        label: `${
                          teachers.find((t) => t._id === teacherId).name
                        } (${teachers.find((t) => t._id === teacherId).email})`,
                      }
                    : null
                }
                onChange={(selected) =>
                  setTeacherId(selected ? selected.value : "")
                }
                placeholder="Search Teacher..."
                isClearable
                className="mb-4"
              />
            </div>

            <button
              type="button"
              onClick={handleAssignTeacher}
              className="bg-indigo-600 text-white px-4 py-2 rounded"
            >
              Assign Teacher
            </button>
          </form>

          <div className="mt-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-xl font-bold">Assigned Teachers</h2>

              <select
                value={filterClass}
                onChange={(e) => setFilterClass(e.target.value)}
                className="border p-2 rounded w-60"
              >
                <option value="">All Classes</option>

                {classes.map((cls) => (
                  <option key={cls._id} value={cls._id}>
                    {cls.className} - {cls.section}
                  </option>
                ))}
              </select>
            </div>

            {filteredClasses.map((cls) => (
              <div key={cls._id} className="bg-white p-4 rounded shadow mb-3">
                <h3 className="font-bold">
                  {cls.className} - {cls.section}
                </h3>

                <p>
                  Teacher:{" "}
                  {cls.classTeacher ? cls.classTeacher.name : "Not Assigned"}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AssignTeacher;
