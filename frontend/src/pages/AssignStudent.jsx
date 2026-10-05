import { useState, useEffect } from "react";
import Select from "react-select";
import axios from "axios";
import { GraduationCap, UserRound, Users } from "lucide-react";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";
import ModulePageHeader from "../components/layout/ModulePageHeader";
import { formatStudentLabel } from "../utils/studentDisplay";

const AssignStudent = () => {
  const [classes, setClasses] = useState([]);
  const [students, setStudents] = useState([]);
  const [assignedStudents, setAssignedStudents] = useState([]);
  const [classId, setClassId] = useState("");
  const [studentId, setStudentId] = useState("");
  const [filterClass, setFilterClass] = useState("");

  async function fetchClasses() {
    try {
      const token = sessionStorage.getItem("token");

      const response = await axios.get(
        "/api/classes/classes",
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

  async function fetchStudents() {
    try {
      const token = sessionStorage.getItem("token");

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

  async function fetchAssignedStudents() {
    try {
      const token = sessionStorage.getItem("token");

      const response = await axios.get(
        "/api/auth/students/class-assignment",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      setAssignedStudents(response.data);
    } catch (error) {
      console.log(error);
    }
  };

  const handleAssignStudent = async () => {
    try {
      const token = sessionStorage.getItem("token");

      const response = await axios.put(
        "/api/classes/assign-student",
        {
          classId,
          studentId,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      console.log(response.data);
      fetchStudents();
      fetchAssignedStudents();

      setClassId("");
      setStudentId("");
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchClasses();
    fetchStudents();
    fetchAssignedStudents();
  }, []);

  const filteredAssignedStudents = filterClass
    ? assignedStudents.filter((student) => student.classId?._id === filterClass)
    : assignedStudents;

  const selectStyles = {
    control: (base, state) => ({
      ...base,
      minHeight: 44,
      borderRadius: 14,
      borderColor: state.isFocused ? "#cbd5e1" : "#e2e8f0",
      backgroundColor: "#f8fafc",
      boxShadow: state.isFocused
        ? "0 0 0 4px rgba(226, 232, 240, 0.9)"
        : "none",
      "&:hover": {
        borderColor: "#cbd5e1",
      },
    }),
    menu: (base) => ({
      ...base,
      borderRadius: 14,
      borderColor: "#e2e8f0",
      boxShadow: "0 18px 40px -24px rgba(15,23,42,0.5)",
      overflow: "hidden",
    }),
    option: (base, state) => ({
      ...base,
      backgroundColor: state.isSelected
        ? "#0f172a"
        : state.isFocused
          ? "#f1f5f9"
          : "#ffffff",
      color: state.isSelected ? "#ffffff" : "#0f172a",
    }),
    placeholder: (base) => ({
      ...base,
      color: "#94a3b8",
    }),
    singleValue: (base) => ({
      ...base,
      color: "#0f172a",
    }),
  };

  return (
    <div className="flex min-h-screen bg-slate-100">
      <Sidebar />

      <div className="flex-1">
        <Navbar />

        <main className="bg-[linear-gradient(180deg,#f8fafc_0%,#f1f5f9_100%)] p-3 sm:p-4 md:p-6 lg:p-8">
          <ModulePageHeader
            eyebrow="Academics"
            title="Assign / Change Student Class"
            subtitle="Manage student placement across classrooms."
            icon={GraduationCap}
            badgeLabel="Class assignment"
          />

          <section className="grid gap-6 xl:grid-cols-[minmax(310px,380px)_minmax(0,1fr)]">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)] sm:p-5 md:p-6">
              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-white">
                  <GraduationCap size={18} />
                </div>

                <div>
                  <h2 className="text-lg font-semibold text-slate-900">
                    Assign Student
                  </h2>
                  <p className="mt-1 text-sm leading-relaxed text-slate-500">
                    Move a student to a new class using the current ERP
                    workflow.
                  </p>
                </div>
              </div>

              <form className="space-y-4">
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Class
                  </label>

                  <select
                    value={classId}
                    onChange={(e) => setClassId(e.target.value)}
                    className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 py-2.5 px-3 text-sm text-slate-700 outline-none transition duration-200 focus:border-slate-300 focus:bg-white focus:ring-4 focus:ring-slate-200"
                  >
                    <option value="">Select Class</option>

                    {classes.map((cls) => (
                      <option key={cls._id} value={cls._id}>
                        {cls.className} - {cls.section}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Student
                  </label>

                  <Select
                    options={students.map((student) => ({
                      value: student._id,
                      label: `${formatStudentLabel(student)} ${
                        student.classId
                          ? `(${student.classId.className}-${student.classId.section})`
                          : "(Not Assigned)"
                      }`,
                    }))}
                    value={
                      students
                        .filter((student) => student._id === studentId)
                        .map((student) => ({
                          value: student._id,
                          label: `${formatStudentLabel(student)} ${
                            student.classId
                              ? `(${student.classId.className}-${student.classId.section})`
                              : "(Not Assigned)"
                          }`,
                        }))[0] || null
                    }
                    onChange={(selected) =>
                      setStudentId(selected ? selected.value : "")
                    }
                    placeholder="Search Student..."
                    isClearable
                    styles={selectStyles}
                    className="text-sm"
                  />
                </div>

                <button
                  type="button"
                  onClick={handleAssignStudent}
                  className="inline-flex w-full items-center justify-center rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-[0_12px_24px_-14px_rgba(15,23,42,0.8)] transition duration-200 hover:-translate-y-0.5 hover:bg-slate-800 sm:w-auto"
                >
                  Assign Student
                </button>
              </form>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)] sm:p-5 md:p-6">
              <div className="mb-5 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-900 text-white">
                    <Users size={18} />
                  </div>

                  <div>
                    <h2 className="text-lg font-semibold text-slate-900">
                      Assigned Students
                    </h2>
                    <p className="mt-1 text-sm leading-relaxed text-slate-500">
                      View the current student-to-class assignments.
                    </p>
                  </div>
                </div>

                <div className="w-full sm:w-auto">
                  <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2">
                    <select
                      value={filterClass}
                      onChange={(e) => setFilterClass(e.target.value)}
                      className="w-full appearance-none bg-transparent text-sm text-slate-700 outline-none"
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
              </div>

              {filteredAssignedStudents.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-4 py-10 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-slate-500 shadow-sm">
                    <UserRound size={18} />
                  </div>
                  <p className="mt-4 text-base font-semibold text-slate-700">
                    No students found for this class.
                  </p>
                  <p className="mt-1 text-sm text-slate-500">
                    Use the assignment form to place a student into a class.
                  </p>
                </div>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  {filteredAssignedStudents.map((student) => (
                    <div
                      key={student._id}
                      className="rounded-2xl border border-slate-200 bg-slate-50 p-4 transition duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:bg-white"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <h3 className="truncate text-base font-semibold text-slate-900">
                            {formatStudentLabel(student)}
                          </h3>
                          <p className="mt-1 text-sm text-slate-500">
                            {student.classId
                              ? `${student.classId.className} - ${student.classId.section}`
                              : "Not Assigned"}
                          </p>
                          <p className="mt-2 text-xs font-semibold uppercase tracking-[0.16em] text-slate-400">
                            Roll No: {student.rollNo || "Pending"}
                          </p>
                          <p className="mt-1 font-mono text-xs font-semibold text-indigo-700">
                            ID: {student.studentUniqueId || "Pending"}
                          </p>
                        </div>

                        <span className="inline-flex shrink-0 items-center rounded-full bg-slate-900 px-2.5 py-1 text-[10px] font-semibold text-white">
                          Active
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </section>
        </main>
      </div>
    </div>
  );
};

export default AssignStudent;
