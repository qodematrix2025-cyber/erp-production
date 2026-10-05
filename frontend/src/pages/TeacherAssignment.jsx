import {useState, useEffect} from "react";
import { ClipboardList } from "lucide-react";
import { useNotification } from "../components/layout/NotificationProvider";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";
import ModulePageHeader from "../components/layout/ModulePageHeader";

const TeacherAssignment = () => {
  const [classes, setClasses] = useState([]);
  const { showToast, confirmAction } = useNotification();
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

  async function fetchClasses() {
    try {
      const token = sessionStorage.getItem("token");
      const res = await axios.get("/api/classes/classes", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setClasses(res.data);
    } catch (error) {
      console.log(error);
    }
  };

  async function fetchSubjects() {
    try {
      const token = sessionStorage.getItem("token");
      const res = await axios.get(
        "/api/subjects/teacher-subjects",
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

  async function fetchAssignments(selectedClassId) {
    try {
      if (!selectedClassId) {
        setAssignments([]);
        return;
      }
      const token = sessionStorage.getItem("token");
      const res = await axios.get(
        `/api/assignments/class/${selectedClassId}`,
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
      const token = sessionStorage.getItem("token");
      const assignmentData = {
        title,
        description,
        classId,
        subjectId,
        dueDate,
      };
      if (editingId) {
        await axios.put(
          `/api/assignments/${editingId}`,
          assignmentData,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );
        showToast("Assignment updated successfully");
      } else {
        await axios.post(
          "/api/assignments/create",
          assignmentData,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );
        showToast("Assignment created successfully");
      }
      setTitle("");
      setDescription("");
      setSubjectId("");
      setDueDate("");
      setEditingId(null);
      fetchAssignments(classId);
    } catch (error) {
      console.log(error);
      showToast(error.response?.data?.message || "Something went wrong", "error");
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
    const confirmed = await confirmAction("Confirm action", "Delete this assignment?");
      if (!confirmed) return;
    try {
      const token = sessionStorage.getItem("token");
      await axios.delete(`/api/assignments/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      showToast("Assignment deleted successfully");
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
    <div className="flex min-h-screen bg-slate-100">
      <Sidebar />

      <div className="flex-1">
        <Navbar />

        <main className="bg-[linear-gradient(180deg,#f8fafc_0%,#f1f5f9_100%)] p-4 md:p-6 lg:p-8">
          <ModulePageHeader
            eyebrow="Teacher Tasks"
            title="Assignment Manager"
            subtitle="Create, update, and review assignments for your classes."
            icon={ClipboardList}
            badgeLabel="Teacher"
            badgeIcon={ClipboardList}
          />

          <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,520px)]">
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.35)]">
              <h2 className="text-xl font-semibold text-slate-900 mb-4">
                Create Assignment
              </h2>
              <form
                onSubmit={handleSubmit}
                className="grid grid-cols-1 md:grid-cols-2 gap-4"
              >
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Class
                  </label>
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
                    className="w-full rounded-xl border-slate-200 bg-slate-50 focus:ring-slate-200 border p-3 text-sm text-slate-900"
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
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Subject
                  </label>
                  <select
                    value={subjectId}
                    onChange={(e) => setSubjectId(e.target.value)}
                    className="w-full rounded-xl border-slate-200 bg-slate-50 focus:ring-slate-200 border p-3 text-sm text-slate-900"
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
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Assignment Title
                  </label>
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="Enter assignment title"
                    className="w-full rounded-xl border-slate-200 bg-slate-50 focus:ring-slate-200 border p-3 text-sm text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Due Date
                  </label>
                  <input
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-full rounded-xl border-slate-200 bg-slate-50 focus:ring-slate-200 border p-3 text-sm text-slate-900"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Description
                  </label>
                  <textarea
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    rows={4}
                    placeholder="Enter assignment description"
                    className="w-full rounded-xl border-slate-200 bg-slate-50 focus:ring-slate-200 border p-3 text-sm text-slate-900"
                  />
                </div>
                <div className="md:col-span-2">
                  <button
                    type="submit"
                    className="inline-flex items-center justify-center rounded-xl bg-slate-900 hover:bg-slate-800 text-white px-5 py-2 text-sm font-semibold transition"
                  >
                    {editingId ? "Update Assignment" : "Create Assignment"}
                  </button>
                </div>
              </form>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.35)]">
              <h2 className="text-xl font-semibold text-slate-900 mb-4">
                My Assignments
              </h2>
              <div className="overflow-x-auto rounded-2xl border border-slate-200">
                <table className="min-w-full text-left text-sm">
                  <thead className="bg-slate-50 text-slate-700">
                    <tr>
                      <th className="border px-4 py-3">Title</th>
                      <th className="border px-4 py-3">Subject</th>
                      <th className="border px-4 py-3">Due Date</th>
                      <th className="border px-4 py-3">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {assignments.length === 0 ? (
                      <tr>
                        <td
                          colSpan="4"
                          className="border px-4 py-10 text-center text-slate-500"
                        >
                          Select a class to view assignments.
                        </td>
                      </tr>
                    ) : (
                      assignments.map((assignment) => (
                        <tr key={assignment._id} className="hover:bg-slate-50">
                          <td className="border px-4 py-3 text-center">
                            {assignment.title}
                          </td>
                          <td className="border px-4 py-3 text-center">
                            {assignment.subjectId?.subjectName}
                          </td>
                          <td className="border px-4 py-3 text-center">
                            {new Date(assignment.dueDate).toLocaleDateString(
                              "en-GB",
                              {
                                day: "2-digit",
                                month: "short",
                                year: "numeric",
                              },
                            )}
                          </td>
                          <td className="border px-4 py-3">
                            <div className="flex flex-wrap justify-center gap-2">
                              <button
                                onClick={() => handleEdit(assignment)}
                                className="rounded-xl bg-amber-500 hover:bg-amber-600 px-3 py-2 text-xs font-semibold text-white"
                              >
                                Edit
                              </button>
                              <button
                                onClick={() => handleDelete(assignment._id)}
                                className="rounded-xl bg-rose-600 hover:bg-rose-700 px-3 py-2 text-xs font-semibold text-white"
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
                                className="rounded-xl bg-slate-900 hover:bg-slate-800 px-3 py-2 text-xs font-semibold text-white"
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
            </section>
          </div>
        </main>
      </div>
    </div>
  );
};

export default TeacherAssignment;
