import Select from "react-select";
import { useNotification } from "../components/layout/NotificationProvider";
import {useState, useEffect} from "react";
import axios from "axios";
import {
  BookOpenText,
 BookOpen,
  PencilLine,
  PlusCircle,
  Trash2,
} from "lucide-react";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";
import ModulePageHeader from "../components/layout/ModulePageHeader";

const Subjects = () => {
  const [subjectName, setSubjectName] = useState("");
  const { showToast, confirmAction } = useNotification();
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

      const res = await axios.get("/api/subjects", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setSubjects(res.data);
    } catch (error) {
      console.log(error);
    }
  };

  async function fetchTeachers() {
    try {
      const token = sessionStorage.getItem("token");

      const res = await axios.get("/api/auth/teachers", {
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
      return showToast("Please fill all fields", "error");
    }

    try {
      const token = sessionStorage.getItem("token");

      await axios.post(
        "/api/subjects/create",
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

      showToast("Subject Created");
      setSubjectName("");
      setClassId("");
      fetchSubjects();
    } catch (error) {
      console.log(error);
      showToast(error.response?.data?.message, "error");
    }
  };

  const handleUpdateSubject = async () => {
    if (!subjectName || !classId) {
      return showToast("Please fill all fields", "error");
    }

    try {
      const token = sessionStorage.getItem("token");

      await axios.put(
        `/api/subjects/${editingId}`,
        {
          subjectName,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      showToast("Subject Updated Successfully");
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
      return showToast("Please select subject and teacher", "error");
    }

    try {
      const token = sessionStorage.getItem("token");

      await axios.put(
        "/api/subjects/assign-teacher",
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

      showToast("Teacher Assigned");
      setSelectedSubject("");
      setSelectedTeacher("");
      fetchSubjects();
    } catch (error) {
      console.log(error);
      showToast(error.response?.data?.message, "error");
    }
  };

  const handleDelete = async (id) => {
    const confirmed = await confirmAction("Confirm action", "Are you sure you want to delete this subject?");
    if (!confirmed) {
      return;
    }

    try {
      const token = sessionStorage.getItem("token");

      await axios.delete(`/api/subjects/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      showToast("Subject Deleted");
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
    <div className="flex min-h-screen bg-slate-100">
      <Sidebar />

      <div className="flex-1">
        <Navbar />

        <main className="bg-[linear-gradient(180deg,#f8fafc_0%,#f1f5f9_100%)] p-4 md:p-6 lg:p-8">
          <ModulePageHeader
            eyebrow="Curriculum"
            title="Subject Management"
            subtitle="Configure subjects and assign teachers across class sections."
            icon={BookOpenText}
            badgeLabel="Courses"
          />

          <section className="grid gap-6 xl:grid-cols-[minmax(0,420px)_minmax(0,1fr)]">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)] md:p-6">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white">
                  <BookOpen size={18} />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-slate-900">
                    {editingId ? "Edit Subject" : "Add New Subject"}
                  </h2>
                  <p className="text-sm text-slate-500">
                    {editingId
                      ? "Update the subject configuration and class assignment."
                      : "Create a new subject for an existing class section."}
                  </p>
                </div>
              </div>

              <div className="mt-5 grid gap-4">
                <label className="grid gap-2 text-sm font-medium text-slate-700">
                  Subject Name
                  <input
                    type="text"
                    value={subjectName}
                    onChange={(e) => setSubjectName(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 outline-none transition duration-200 focus:border-slate-300 focus:bg-white focus:ring-4 focus:ring-slate-200"
                    placeholder="Enter subject name"
                  />
                </label>

                <label className="grid gap-2 text-sm font-medium text-slate-700">
                  Select Class
                  <select
                    value={classId}
                    onChange={(e) => setClassId(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 outline-none transition duration-200 focus:border-slate-300 focus:bg-white focus:ring-4 focus:ring-slate-200"
                    disabled={editingId}
                  >
                    <option value="">Select Class</option>
                    {classes.map((item) => (
                      <option key={item._id} value={item._id}>
                        {item.className} - {item.section}
                      </option>
                    ))}
                  </select>
                </label>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={
                      editingId ? handleUpdateSubject : handleCreateSubject
                    }
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-[0_12px_24px_-14px_rgba(15,23,42,0.8)] transition duration-200 hover:-translate-y-0.5 hover:bg-slate-800"
                  >
                    <PlusCircle size={16} />
                    {editingId ? "Update Subject" : "Create Subject"}
                  </button>

                  {editingId ? (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingId(null);
                        setSubjectName("");
                        setClassId("");
                      }}
                      className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:bg-slate-50"
                    >
                      Cancel
                    </button>
                  ) : null}
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)] md:p-6">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white">
                  <BookOpenText size={18} />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-slate-900">
                    Assign Teacher
                  </h2>
                  <p className="text-sm text-slate-500">
                    Link a subject with the teacher responsible for that class.
                  </p>
                </div>
              </div>

              <div className="mt-5 grid gap-4">
                <label className="grid gap-2 text-sm font-medium text-slate-700">
                  Class
                  <select
                    value={assignClass}
                    onChange={(e) => {
                      setAssignClass(e.target.value);
                      setSelectedSubject("");
                    }}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 outline-none transition duration-200 focus:border-slate-300 focus:bg-white focus:ring-4 focus:ring-slate-200"
                  >
                    <option value="">Select Class</option>
                    {classes.map((item) => (
                      <option key={item._id} value={item._id}>
                        {item.className} - {item.section}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="grid gap-2 text-sm font-medium text-slate-700">
                  Subject
                  <select
                    value={selectedSubject}
                    onChange={(e) => setSelectedSubject(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 outline-none transition duration-200 focus:border-slate-300 focus:bg-white focus:ring-4 focus:ring-slate-200"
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
                </label>

                <div>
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
                </div>

                <button
                  type="button"
                  onClick={handleAssignTeacher}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-4 py-2.5 text-sm font-semibold text-white shadow-[0_12px_24px_-14px_rgba(15,23,42,0.8)] transition duration-200 hover:-translate-y-0.5 hover:bg-emerald-700"
                >
                  Assign Teacher
                </button>
              </div>
            </div>
          </section>

          <section className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)]">
            <div className="flex flex-col gap-4 border-b border-slate-200 px-4 py-4 md:flex-row md:items-center md:justify-between md:px-5">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">
                  Subject Catalog
                </h2>
                <p className="text-sm text-slate-500">
                  Manage current subjects and teacher assignments.
                </p>
              </div>
              <div className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700">
                {subjects.length} Records
              </div>
            </div>

            {subjects.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="min-w-full text-left text-sm">
                  <thead className="bg-slate-50 text-slate-600">
                    <tr>
                      <th className="px-4 py-3 font-semibold">Subject</th>
                      <th className="px-4 py-3 font-semibold">Class</th>
                      <th className="px-4 py-3 font-semibold">Teacher</th>
                      <th className="px-4 py-3 font-semibold">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 bg-white">
                    {subjects.map((subject) => (
                      <tr
                        key={subject._id}
                        className="transition duration-200 hover:bg-slate-50/80"
                      >
                        <td className="px-4 py-3 font-semibold text-slate-800">
                          {subject.subjectName}
                        </td>
                        <td className="px-4 py-3 text-slate-600">
                          {subject.classId?.className} -{" "}
                          {subject.classId?.section}
                        </td>
                        <td className="px-4 py-3 text-slate-600">
                          {subject.teacherId?.name || "Not Assigned"}
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex flex-wrap gap-2">
                            <button
                              type="button"
                              onClick={() => handleEdit(subject)}
                              className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-3 py-2 text-xs font-semibold text-white transition duration-200 hover:-translate-y-0.5 hover:bg-amber-600"
                            >
                              <PencilLine size={14} />
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(subject._id)}
                              className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-3 py-2 text-xs font-semibold text-white transition duration-200 hover:-translate-y-0.5 hover:bg-rose-700"
                            >
                              <Trash2 size={14} />
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="px-4 py-10 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
                  <BookOpenText size={18} />
                </div>
                <h3 className="mt-4 text-lg font-semibold text-slate-700">
                  No subjects created yet
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Use the subject form to add a new class subject.
                </p>
              </div>
            )}
          </section>
        </main>
      </div>
    </div>
  );
};

export default Subjects;
