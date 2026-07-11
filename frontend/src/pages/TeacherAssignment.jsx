import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";

const TeacherAssignment = () => {
  const [classes, setClasses] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [assignments, setAssignments] = useState([]);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [classId, setClassId] = useState("");
  const [subjectId, setSubjectId] = useState("");
  const [dueDate, setDueDate] = useState("");

  const [editingId, setEditingId] = useState(null);
  const [filteredSubjects, setFilteredSubjects] = useState([]);

  const navigate = useNavigate();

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

  const fetchAssignments = async (selectedClassId) => {
    try {
      if (!selectedClassId) {
        setAssignments([]);
        return;
      }

      const token = localStorage.getItem("token");

      const res = await axios.get(
        `http://localhost:5000/api/assignments/class/${selectedClassId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      setAssignments(res.data.assignments);
    } catch (error) {
      console.log(error);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const token = localStorage.getItem("token");

      const assignmentData = {
        title,
        description,
        classId,
        subjectId,
        dueDate,
      };

      if (editingId) {
        await axios.put(
          `http://localhost:5000/api/assignments/${editingId}`,
          assignmentData,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        alert("Assignment updated successfully");
      } else {
        await axios.post(
          "http://localhost:5000/api/assignments/create",
          assignmentData,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        alert("Assignment created successfully");
      }

      setTitle("");
      setDescription("");
      setSubjectId("");
      setDueDate("");
      setEditingId(null);

      fetchAssignments(classId);
    } catch (error) {
      console.log(error);
      alert(error.response?.data?.message || "Something went wrong");
    }
  };

  const handleEdit = (assignment) => {
    setEditingId(assignment._id);

    setTitle(assignment.title);

    setDescription(assignment.description);

    setClassId(assignment.classId._id);

    setSubjectId(assignment.subjectId._id);

    setDueDate(assignment.dueDate.split("T")[0]);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this assignment?")) return;

    try {
      const token = localStorage.getItem("token");

      await axios.delete(`http://localhost:5000/api/assignments/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      alert("Assignment deleted successfully");

      fetchAssignments(classId);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchClasses();
    fetchSubjects();
  }, []);

  return (
    <div className="flex min-h-screen">
      <Sidebar />

      <div className="flex-1">
        <Navbar />

        <div className="p-6">
          <div className="bg-white rounded-lg shadow p-6">
            <h1 className="text-3xl font-bold mb-6">My Assignments</h1>
          </div>

          <form
            onSubmit={handleSubmit}
            className="grid grid-cols-1 md:grid-cols-2 gap-4"
          >
            <div>
              <label className="block font-medium mb-1">Class</label>

              <select
                value={classId}
                onChange={(e) => {
                  const selectedClass = e.target.value;

                  setClassId(selectedClass);

                  fetchAssignments(selectedClass);

                  setFilteredSubjects(
                    subjects.filter(
                      (subject) => subject.classId?._id === selectedClass,
                    ),
                  );

                  setSubjectId("");
                }}
                className="w-full border rounded-lg p-2"
              >
                <option value="">Select Class</option>

                {classes?.map((cls) => (
                  <option key={cls._id} value={cls._id}>
                    {cls.className} - {cls.section}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-medium mb-1">Subject</label>

              <select
                value={subjectId}
                onChange={(e) => setSubjectId(e.target.value)}
                className="w-full border rounded-lg p-2"
              >
                <option value="">Select Subject</option>

                {filteredSubjects.map((subject) => (
                  <option key={subject._id} value={subject._id}>
                    {subject.subjectName}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block font-medium mb-1">Assignment Title</label>

              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Enter assignment title"
                className="w-full border rounded-lg p-2"
              />
            </div>

            <div>
              <label className="block font-medium mb-1">Due Date</label>

              <input
                type="date"
                value={dueDate}
                onChange={(e) => setDueDate(e.target.value)}
                className="w-full border rounded-lg p-2"
              />
            </div>

            <div className="md:col-span-2">
              <label className="block font-medium mb-1">Description</label>

              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={4}
                placeholder="Enter assignment description"
                className="w-full border rounded-lg p-2"
              />
            </div>

            <div className="md:col-span-2">
              <button
                type="submit"
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2 rounded-lg"
              >
                {editingId ? "Update Assignment" : "Create Assignment"}
              </button>
            </div>
          </form>

          <div className="mt-8">
            <h2 className="text-2xl font-bold mb-4">My Assignments</h2>
          </div>

          <div className="overflow-x-auto bg-white rounded-lg shadow">
            <table className="w-full border-collapse">
              <thead className="bg-gray-100">
                <tr>
                  <th className="border p-3">Title</th>
                  <th className="border p-3">Subject</th>

                  <th className="border p-3">Due Date</th>
                  <th className="border p-3">Action</th>
                </tr>
              </thead>

              <tbody>
                {assignments.length === 0 ? (
                  <tr>
                    <td
                      colSpan="5"
                      className="text-center py-6 text-gray-500 font-medium"
                    >
                      Select a class to view assignments.
                    </td>
                  </tr>
                ) : (
                  assignments.map((assignment) => (
                    <tr key={assignment._id}>
                      <td className="border p-3 text-center">{assignment.title}</td>

                      <td className="border p-3 text-center">
                        {assignment.subjectId?.subjectName}
                      </td>

                      <td className="border p-3 text-center">
                        {new Date(assignment.dueDate).toLocaleDateString(
                          "en-GB",
                          {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          },
                        )}
                      </td>

                      <td className="border p-3">
                        <div className="flex justify-center gap-2">
                          <button
                            onClick={() => handleEdit(assignment)}
                            className="bg-yellow-500 hover:bg-yellow-600 text-white px-3 py-1 rounded"
                          >
                            Edit
                          </button>

                          <button
                            onClick={() => handleDelete(assignment._id)}
                            className="bg-red-600 hover:bg-red-700 text-white px-3 py-1 rounded"
                          >
                            Delete
                          </button>

                          <button
                            onClick={() =>
                              navigate(
                                `/teacher-submissions/${assignment._id}`,
                                {
                                  state: assignment,
                                },
                              )
                            }
                            className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded"
                          >
                            View Submissions
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TeacherAssignment;
