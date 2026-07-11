import { useState, useEffect } from "react";
import Select from "react-select";
import axios from "axios";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";

const LinkParent = () => {
  const [parents, setParents] = useState([]);
  const [classes, setClasses] = useState([]);
  const [students, setStudents] = useState([]);

  const [selectedClass, setSelectedClass] = useState("");
  const [parentId, setParentId] = useState("");
  const [studentId, setStudentId] = useState("");
  const [relation, setRelation] = useState("");

  const fetchParents = async () => {
    try {
      const token = localStorage.getItem("token");

      const response = await axios.get(
        "http://localhost:5000/api/auth/parents",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      setParents(response.data);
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
    fetchParents();
    fetchClasses();
  }, []);

  const handleLinkParent = async () => {
    try {
      const token = localStorage.getItem("token");

      const response = await axios.post(
        "http://localhost:5000/api/parents/link-student",
        {
          parentId,
          studentId,
          relation,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      console.log(response.data);

      setParentId("");
      setStudentId("");
      setRelation("");
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div className="flex min-h-screen">
      <Sidebar />

      <div className="flex-1">
        <Navbar />

        <div className="p-6">
          <h1 className="text-2xl font-bold mb-6">Link Parent To Student</h1>

          <form className="bg-white p-6 rounded-lg shadow">
            <div className="mb-4">
              <label>Parent</label>

              <Select
                options={parents.map((parent) => ({
                  value: parent._id,
                  label: `${parent.name} (${parent.email})`,
                }))}
                value={
                  parents
                    .filter((parent) => parent._id === parentId)
                    .map((parent) => ({
                      value: parent._id,
                      label: `${parent.name} (${parent.email})`,
                    }))[0] || null
                }
                onChange={(selected) =>
                  setParentId(selected ? selected.value : "")
                }
                placeholder="Search Parent..."
                isClearable
              />
            </div>

            <div className="mb-4">
              <label>Class</label>

              <select
                value={selectedClass}
                onChange={(e) => {
                  setSelectedClass(e.target.value);
                  setStudentId("");
                  fetchStudents(e.target.value);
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
              <label>Student</label>

              <select
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                disabled={!selectedClass}
                className="w-full border p-2 rounded disabled:bg-gray-100"
              >
                <option value="">
                  {selectedClass ? "Select Student" : "Select Class First"}
                </option>

                {students.map((student) => (
                  <option key={student._id} value={student._id}>
                    {student.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="mb-4">
              <label>Relation</label>

              <select
                value={relation}
                onChange={(e) => setRelation(e.target.value)}
                className="w-full border p-2 rounded"
              >
                <option value="">Select Relation</option>
                <option value="father">Father</option>
                <option value="mother">Mother</option>
                <option value="guardian">Guardian</option>
              </select>
            </div>

            <button
              type="button"
              onClick={handleLinkParent}
              className="bg-indigo-600 text-white px-4 py-2 rounded"
            >
              Link Parent
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default LinkParent;
