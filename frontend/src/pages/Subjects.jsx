import Select from "react-select";
import { useState, useEffect } from "react";
import axios from "axios";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";

const Subjects = () => {
  const [subjectName, setSubjectName] = useState("");
  const [classId, setClassId] = useState("");

  const [classes, setClasses] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [teachers, setTeachers] = useState([]);

  const [selectedSubject, setSelectedSubject] = useState("");
  const [selectedTeacher, setSelectedTeacher] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [assignClass, setAssignClass] = useState("");

  const teacherOptions = teachers.map((teacher) => ({
    value: teacher._id,
    label: `${teacher.name} (${teacher.email})`,
  }));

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

  const fetchSubjects = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.get("http://localhost:5000/api/subjects", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setSubjects(res.data);
    } catch (error) {
      console.log(error);
    }
  };

  const fetchTeachers = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.get("http://localhost:5000/api/auth/teachers", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setTeachers(res.data);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchClasses();
    fetchSubjects();
    fetchTeachers();
  }, []);

  const handleCreateSubject = async () => {
    if (!subjectName || !classId) {
      return alert("Please fill all fields");
    }
    try {
      const token = localStorage.getItem("token");

      await axios.post(
        "http://localhost:5000/api/subjects/create",
        {
          subjectName,
          classId,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      alert("Subject Created");

      setSubjectName("");
      setClassId("");

      fetchSubjects();
    } catch (error) {
      console.log(error);
      alert(error.response?.data?.message);
    }
  };

  const handleUpdateSubject = async () => {
    if (!subjectName || !classId) {
      return alert("Please fill all fields");
    }
    try {
      const token = localStorage.getItem("token");

      await axios.put(
        `http://localhost:5000/api/subjects/${editingId}`,
        {
          subjectName,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      alert("Subject Updated Successfully");

      setEditingId(null);

      setSubjectName("");

      setClassId("");

      fetchSubjects();
    } catch (error) {
      console.log(error);
    }
  };

  const handleAssignTeacher = async () => {
    if (!selectedSubject || !selectedTeacher) {
      return alert("Please select subject and teacher");
    }
    try {
      const token = localStorage.getItem("token");

      await axios.put(
        "http://localhost:5000/api/subjects/assign-teacher",
        {
          subjectId: selectedSubject,
          teacherId: selectedTeacher,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      alert("Teacher Assigned");

      setSelectedSubject("");
      setSelectedTeacher("");

      fetchSubjects();
    } catch (error) {
      console.log(error);
      alert(error.response?.data?.message);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this subject?")) {
      return;
    }
    try {
      const token = localStorage.getItem("token");

      await axios.delete(`http://localhost:5000/api/subjects/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      alert("Subject Deleted");

      fetchSubjects();
    } catch (error) {
      console.log(error);
    }
  };

  const handleEdit = (subject) => {
    setEditingId(subject._id);

    setSubjectName(subject.subjectName);

    setClassId(subject.classId?._id);
  };
  return (
    <div className="flex min-h-screen">
      <Sidebar />

      <div className="flex-1">
        <Navbar />

        <div className="p-6">
          <div className="bg-white p-6 rounded-lg shadow mb-6">
            <div className="mb-4">
              <label>Subject Name</label>

              <input
                type="text"
                value={subjectName}
                onChange={(e) => setSubjectName(e.target.value)}
                className="w-full border p-2 rounded"
                placeholder="Enter subject name"
              />
            </div>

            <div className="mb-4">
              <label>Select Class</label>

              <select
                value={classId}
                onChange={(e) => setClassId(e.target.value)}
                className="w-full border p-2 rounded"
                disabled={editingId}
              >
                <option value="">Select Class</option>

                {classes.map((item) => (
                  <option key={item._id} value={item._id}>
                    {item.className} - {item.section}
                  </option>
                ))}
              </select>
            </div>
            <button
              onClick={editingId ? handleUpdateSubject : handleCreateSubject}
              className="bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700"
            >
              {editingId ? "Update Subject" : "Create Subject"}
            </button>

            {editingId && (
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setSubjectName("");
                  setClassId("");
                }}
                className="ml-2 bg-gray-500 text-white px-4 py-2 rounded"
              >
                Cancel
              </button>
            )}
          </div>

          <div className="bg-white p-6 rounded-lg shadow mb-6">
            <h2 className="text-xl font-bold mb-4">Assign Teacher</h2>

            <select
              value={assignClass}
              onChange={(e) => {
                setAssignClass(e.target.value);
                setSelectedSubject("");
              }}
              className="w-full border p-2 rounded mb-4"
            >
              <option value="">Select Class</option>

              {classes.map((item) => (
                <option key={item._id} value={item._id}>
                  {item.className} - {item.section}
                </option>
              ))}
            </select>

            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              className="w-full border p-2 rounded mb-4"
            >
              <option value="">Select Subject</option>

              {subjects
                .filter((subject) => subject.classId?._id === assignClass)
                .map((subject) => (
                  <option key={subject._id} value={subject._id}>
                    {subject.subjectName} ({subject.classId?.className} -{" "}
                    {subject.classId?.section})
                  </option>
                ))}
            </select>

            <Select
              options={teacherOptions}
              placeholder="Search Teacher..."
              value={
                teacherOptions.find(
                  (option) => option.value === selectedTeacher,
                ) || null
              }
              onChange={(selectedOption) =>
                setSelectedTeacher(selectedOption?.value || "")
              }
              isSearchable
              className="w-full mb-4"
            />

            <button
              onClick={handleAssignTeacher}
              className="bg-green-600 text-white px-4 py-2 rounded"
            >
              Assign Teacher
            </button>
          </div>

          <div className="bg-white rounded-lg shadow overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-100">
                  <th className="p-3 text-left">Subject</th>
                  <th className="p-3 text-left">Class</th>
                  <th className="p-3 text-left">Teacher</th>
                  <th className="p-3 text-left">Actions</th>
                </tr>
              </thead>

              <tbody>
                {subjects.map((subject) => (
                  <tr key={subject._id} className="border-b">
                    <td className="p-3">{subject.subjectName}</td>

                    <td className="p-3">
                      {subject.classId?.className} - {subject.classId?.section}
                    </td>

                    <td className="p-3">
                      {subject.teacherId?.name || "Not Assigned"}
                    </td>

                    <td className="p-3">
                      <button
                        onClick={() => handleEdit(subject)}
                        className="bg-yellow-500 text-white px-3 py-1 rounded mr-2"
                      >
                        Edit
                      </button>

                      <button
                        onClick={() => handleDelete(subject._id)}
                        className="bg-red-500 text-white px-3 py-1 rounded"
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Subjects;
