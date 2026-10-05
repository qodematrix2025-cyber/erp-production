import {useState, useEffect} from "react";
import { useNotification } from "../components/layout/NotificationProvider";
import axios from "axios";
import { Award, GraduationCap, Percent } from "lucide-react";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";
import ModulePageHeader from "../components/layout/ModulePageHeader";
import { formatStudentLabel } from "../utils/studentDisplay";

const ResultPercentage = () => {
  const [classes, setClasses] = useState([]);
  const { showToast, confirmAction } = useNotification();
  const [students, setStudents] = useState([]);
  const [selectedClass, setSelectedClass] = useState("");
  const [studentId, setStudentId] = useState("");
  const [result, setResult] = useState(null);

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

  async function fetchStudents(classId) {
    try {
      const token = sessionStorage.getItem("token");

      const res = await axios.get(
        `/api/auth/students/class/${classId}`,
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
    fetchClasses();
  }, []);

  const handleGetResult = async () => {
    try {
      const token = sessionStorage.getItem("token");

      const res = await axios.get(
        `/api/marks/percentage/${studentId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      if (!res.data.hasResult) {
        showToast(res.data.message, "error");
        setResult(null);
        return;
      }

      setResult(res.data);
    } catch (error) {
      console.log(error);
      showToast(error.response?.data?.message || "Something went wrong.", "error");
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-100">
      <Sidebar />

      <div className="flex-1">
        <Navbar />

        <main className="bg-[linear-gradient(180deg,#f8fafc_0%,#f1f5f9_100%)] p-4 md:p-6 lg:p-8">
          <ModulePageHeader
            eyebrow="Academics"
            title="Result Percentage"
            subtitle="Check student percentage summaries using the established ERP interface."
            icon={Percent}
            badgeLabel="Performance"
          />

          <section className="grid gap-6 xl:grid-cols-[minmax(0,420px)_minmax(0,1fr)]">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)] md:p-6">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white">
                  <Award size={18} />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-slate-900">
                    Result Lookup
                  </h2>
                  <p className="text-sm text-slate-500">
                    Select a class and student to view the percentage report.
                  </p>
                </div>
              </div>

              <div className="mt-6 space-y-4">
                <label className="grid gap-2 text-sm font-medium text-slate-700">
                  Select Class
                  <select
                    value={selectedClass}
                    onChange={(e) => {
                      const classId = e.target.value;
                      setSelectedClass(classId);
                      setStudentId("");
                      if (classId) {
                        fetchStudents(classId);
                      } else {
                        setStudents([]);
                      }
                    }}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-700 outline-none transition duration-200 focus:border-slate-300 focus:bg-white focus:ring-4 focus:ring-slate-200"
                  >
                    <option value="">Select Class</option>
                    {classes.map((cls) => (
                      <option key={cls._id} value={cls._id}>
                        {cls.className} - {cls.section}
                      </option>
                    ))}
                  </select>
                </label>

                <label className="grid gap-2 text-sm font-medium text-slate-700">
                  Select Student
                  <select
                    disabled={students.length === 0}
                    value={studentId}
                    onChange={(e) => setStudentId(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-700 outline-none transition duration-200 focus:border-slate-300 focus:bg-white focus:ring-4 focus:ring-slate-200 disabled:cursor-not-allowed disabled:bg-slate-100"
                  >
                    <option value="">
                      {students.length === 0
                        ? "No students in this class"
                        : "Select Student"}
                    </option>
                    {students.map((student) => (
                      <option key={student._id} value={student._id}>
                        {formatStudentLabel(student)}
                      </option>
                    ))}
                  </select>
                </label>

                <button
                  onClick={handleGetResult}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-[0_12px_24px_-14px_rgba(15,23,42,0.8)] transition duration-200 hover:-translate-y-0.5 hover:bg-slate-800"
                >
                  <GraduationCap size={16} />
                  Get Result
                </button>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)] md:p-6">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white">
                  <Percent size={18} />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-slate-900">
                    Percentage Summary
                  </h2>
                  <p className="text-sm text-slate-500">
                    View the selected student’s overall performance once
                    available.
                  </p>
                </div>
              </div>

              {result ? (
                <div className="mt-6 grid gap-4">
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                    <p className="text-xs uppercase tracking-[0.24em] text-slate-400">
                      Percentage
                    </p>
                    <p className="mt-3 text-3xl font-semibold text-sky-600">
                      {result.percentage}%
                    </p>
                  </div>
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                    <p className="text-xs uppercase tracking-[0.24em] text-slate-400">
                      Grade
                    </p>
                    <p className="mt-3 text-3xl font-semibold text-emerald-600">
                      {result.grade}
                    </p>
                  </div>
                </div>
              ) : (
                <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-4 py-8 text-center text-slate-500">
                  <p>
                    Select a student and click Get Result to view the summary.
                  </p>
                </div>
              )}
            </div>
          </section>

          {result && (
            <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)]">
              <h2 className="text-lg font-semibold text-slate-900 mb-4">
                Result Details
              </h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <p className="text-sm text-slate-500">Total Subjects</p>
                  <p className="mt-2 text-xl font-semibold text-slate-900">
                    {result.totalSubjects}
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <p className="text-sm text-slate-500">Total Obtained</p>
                  <p className="mt-2 text-xl font-semibold text-slate-900">
                    {result.totalObtained}
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <p className="text-sm text-slate-500">Total Maximum</p>
                  <p className="mt-2 text-xl font-semibold text-slate-900">
                    {result.totalMaximum}
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <p className="text-sm text-slate-500">Grade</p>
                  <p className="mt-2 text-xl font-semibold text-emerald-600">
                    {result.grade}
                  </p>
                </div>
              </div>
            </section>
          )}
        </main>
      </div>
    </div>
  );
};

export default ResultPercentage;
