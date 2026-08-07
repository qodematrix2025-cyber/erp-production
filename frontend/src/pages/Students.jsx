import { useState, useEffect } from "react";
import axios from "axios";
import {
  BookOpen,
  PencilLine,
  PlusCircle,
  Search,
  Trash2,
  Users,
  LockKeyhole,
} from "lucide-react";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";
import ModulePageHeader from "../components/layout/ModulePageHeader";
import ResetPasswordModal from "../components/profile/ResetPasswordModal";

const Students = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [students, setStudents] = useState([]);
  const [editingStudentId, setEditingStudentId] = useState(null);
  const [searchStudent, setSearchStudent] = useState("");
  const [filterClass, setFilterClass] = useState("");
  const [classes, setClasses] = useState([]);
const [showResetModal, setShowResetModal] = useState(false);
const [selectedStudent, setSelectedStudent] = useState(null);

  const handleCreateStudent = async () => {
    try {
      const token = localStorage.getItem("token");

      await axios.post(
        "/api/auth/create-student",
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
        "/api/auth/students",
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

  const handleEditStudent = (student) => {
    setEditingStudentId(student._id);
    setName(student.name);
    setEmail(student.email);
  };

  const handleUpdateStudent = async () => {
    try {
      const token = localStorage.getItem("token");

      await axios.put(
        `/api/auth/student/${editingStudentId}`,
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

      await axios.delete(`/api/auth/student/${id}`, {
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
    <div className="flex min-h-screen bg-slate-100">
      <Sidebar />

      <div className="flex-1">
        <Navbar />

        <main className="bg-[linear-gradient(180deg,#f8fafc_0%,#f1f5f9_100%)] p-4 md:p-6 lg:p-8">
          <ModulePageHeader
            eyebrow="Students"
            title="Student Management"
            subtitle="Create and manage student profiles centrally within the ERP."
            icon={BookOpen}
            badgeLabel="Learners"
          />

          <section className="grid gap-6 xl:grid-cols-[minmax(0,420px)_minmax(0,1fr)]">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)] md:p-6">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white">
                  <Users size={18} />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-slate-900">
                    {editingStudentId ? "Update Student" : "Add New Student"}
                  </h2>
                  <p className="text-sm text-slate-500">
                    {editingStudentId
                      ? "Modify enrollment details for an existing student."
                      : "Create a new student profile for your school."}
                  </p>
                </div>
              </div>

              <div className="mt-5 grid gap-4">
                <label className="grid gap-2 text-sm font-medium text-slate-700">
                  Student Name
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 outline-none transition duration-200 focus:border-slate-300 focus:bg-white focus:ring-4 focus:ring-slate-200"
                    placeholder="Enter student name"
                  />
                </label>

                <label className="grid gap-2 text-sm font-medium text-slate-700">
                  Email Address
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 outline-none transition duration-200 focus:border-slate-300 focus:bg-white focus:ring-4 focus:ring-slate-200"
                    placeholder="Enter student email"
                  />
                </label>

                <label className="grid gap-2 text-sm font-medium text-slate-700">
                  Password
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 outline-none transition duration-200 focus:border-slate-300 focus:bg-white focus:ring-4 focus:ring-slate-200"
                    placeholder="Enter password"
                  />
                </label>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={
                      editingStudentId
                        ? handleUpdateStudent
                        : handleCreateStudent
                    }
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-[0_12px_24px_-14px_rgba(15,23,42,0.8)] transition duration-200 hover:-translate-y-0.5 hover:bg-slate-800"
                  >
                    <PlusCircle size={16} />
                    {editingStudentId ? "Update Student" : "Create Student"}
                  </button>

                  {editingStudentId ? (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingStudentId(null);
                        setName("");
                        setEmail("");
                        setPassword("");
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
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-lg font-semibold text-slate-900">
                    All Students
                  </h2>
                  <p className="text-sm text-slate-500">
                    Filter and manage student accounts with ease.
                  </p>
                </div>

                <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
                  <div className="relative w-full">
                    <Search
                      size={16}
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <input
                      type="text"
                      placeholder="Search students..."
                      value={searchStudent}
                      onChange={(e) => setSearchStudent(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-sm text-slate-700 outline-none transition duration-200 focus:border-slate-300 focus:bg-white focus:ring-4 focus:ring-slate-200"
                    />
                  </div>

                  <select
                    value={filterClass}
                    onChange={(e) => setFilterClass(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 px-3 text-sm text-slate-700 outline-none transition duration-200 focus:border-slate-300 focus:bg-white focus:ring-4 focus:ring-slate-200"
                  >
                    <option value="">All Classes</option>
                    {classes.map((cls) => (
                      <option key={cls._id} value={cls._id}>
                        {cls.className} - {cls.section}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {filteredStudents.length > 0 ? (
                <div className="mt-5 overflow-x-auto rounded-2xl border border-slate-200 bg-slate-50 p-2">
                  <table className="min-w-full text-left text-sm">
                    <thead className="bg-slate-100 text-slate-600">
                      <tr>
                        <th className="px-4 py-3 font-semibold">Student</th>
                        <th className="px-4 py-3 font-semibold">Email</th>
                        <th className="px-4 py-3 font-semibold">Class</th>
                        <th className="px-4 py-3 font-semibold">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 bg-white">
                      {filteredStudents.map((student) => (
                        <tr
                          key={student._id}
                          className="transition duration-200 hover:bg-slate-50/80"
                        >
                          <td className="px-4 py-3 font-semibold text-slate-800">
                            {student.name}
                          </td>
                          <td className="px-4 py-3 text-slate-600">
                            {student.email}
                          </td>
                          <td className="px-4 py-3 text-slate-600">
                            {student.classId
                              ? `${student.classId.className} - ${student.classId.section}`
                              : "Unassigned"}
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex flex-wrap gap-2">
                              <button
                                onClick={() => handleEditStudent(student)}
                                className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-3 py-2 text-xs font-semibold text-white transition duration-200 hover:-translate-y-0.5 hover:bg-amber-600"
                              >
                                <PencilLine size={14} />
                                Edit
                              </button>

                          <button
  onClick={() => {
    setSelectedStudent(student);
    setShowResetModal(true);
  }}
  className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3 py-2 text-xs font-semibold text-white transition duration-200 hover:-translate-y-0.5 hover:bg-blue-700"
>
  <LockKeyhole size={14} />
  Reset Password
</button>

                              <button
                                onClick={() => handleDeleteStudent(student._id)}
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
                <div className="mt-5 px-4 py-10 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
                    <Users size={18} />
                  </div>
                  <h3 className="mt-4 text-lg font-semibold text-slate-700">
                    No students matched
                  </h3>
                  <p className="mt-1 text-sm text-slate-500">
                    Try a different search term or clear the class filter.
                  </p>
                </div>
              )}
            </div>
          </section>
        </main>
      <ResetPasswordModal
  isOpen={showResetModal}
  onClose={() => {
    setShowResetModal(false);
    setSelectedStudent(null);
  }}
  userId={selectedStudent?._id}
  userName={selectedStudent?.name}
/>
      </div>
    </div>
  );
};

export default Students;
