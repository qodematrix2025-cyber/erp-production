import {useState, useEffect} from "react";
import { useNotification } from "../components/layout/NotificationProvider";
import axios from "axios";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";
import ModulePageHeader from "../components/layout/ModulePageHeader";
import { formatStudentLabel } from "../utils/studentDisplay";
import { ClipboardList } from "lucide-react";

const ReportCard = () => {
  const [students, setStudents] = useState([]);
  const { showToast, confirmAction } = useNotification();
  const [studentId, setStudentId] = useState("");
  const [report, setReport] = useState(null);
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState("");

  const selectedStudent = students.find((student) => student._id === studentId);
  const selectedClassDetails = classes.find((cls) => cls._id === selectedClass);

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
  useEffect(() => {
    fetchClasses();
  }, []);

  const handleGetReportCard = async () => {
    try {
      const token = sessionStorage.getItem("token");

      const res = await axios.get(
        `/api/marks/report-card/${studentId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      setReport(res.data);
    } catch (error) {
      console.log(error);
      showToast(error.response?.data?.message, "error");
    }
  };
  return (
    <div className="flex min-h-screen bg-slate-100">
      <Sidebar />

      <div className="flex-1">
        <Navbar />

        <main className="bg-[linear-gradient(180deg,#f8fafc_0%,#f1f5f9_100%)] p-4 md:p-6 lg:p-8">
          <ModulePageHeader
            eyebrow="Reports"
            title="Report Card"
            subtitle="Generate student report cards"
            icon={ClipboardList}
            badgeLabel="Marks"
          />

          <section className="rounded-3xl border border-cyan-100 bg-white p-5 shadow-[0_24px_60px_-36px_rgba(14,116,144,0.3)] md:p-6">
            <div className="mb-5 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-100 text-cyan-700">
                <ClipboardList size={18} />
              </div>
              <div>
                <h2 className="text-lg font-bold text-slate-900">Build a report</h2>
                <p className="text-sm text-slate-500">Choose a class and student to view academic performance.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
              {/* Class */}

              <select
                value={selectedClass}
                onChange={(e) => {
                  setSelectedClass(e.target.value);
                  setStudentId("");
                  fetchStudents(e.target.value);
                }}
                className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm font-medium text-slate-700 outline-none transition focus:border-cyan-400 focus:bg-white focus:ring-4 focus:ring-cyan-100"
              >
                <option value="">Select Class</option>

                {classes.map((cls) => (
                  <option key={cls._1d} value={cls._id}>
                    {cls.className} - {cls.section}
                  </option>
                ))}
              </select>

              {/* Student */}

              <select
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                disabled={!selectedClass}
                className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm font-medium text-slate-700 outline-none transition focus:border-cyan-400 focus:bg-white focus:ring-4 focus:ring-cyan-100 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <option value="">Select Student</option>

                {students.map((student) => (
                  <option key={student._id} value={student._id}>
                    {formatStudentLabel(student)}
                  </option>
                ))}
              </select>

              <button
                onClick={handleGetReportCard}
                className="inline-flex items-center justify-center rounded-xl bg-linear-to-r from-cyan-600 to-indigo-600 px-6 py-3 text-sm font-bold text-white shadow-[0_14px_28px_-16px_rgba(8,145,178,0.8)] transition hover:-translate-y-0.5 hover:from-cyan-700 hover:to-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                disabled={!studentId}
              >
                Get Report Card
              </button>
            </div>

            {/* Report Card */}
            {report && (
              <div className="mt-6 overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)]">
                <div className="border-b border-cyan-100 bg-linear-to-r from-cyan-50 via-white to-indigo-50 p-5 md:p-6">
                  <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
                    <div>
                      <p className="text-[11px] font-bold uppercase tracking-[0.28em] text-cyan-700">Academic record</p>
                      <h2 className="mt-1 text-2xl font-bold tracking-tight text-slate-900">Student Report Card</h2>
                    </div>
                    <div className="flex gap-3">
                      <div className="rounded-xl border border-white bg-white/80 px-4 py-2 shadow-sm">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Grade</p>
                        <p className="text-xl font-bold text-emerald-600">{report.grade || "-"}</p>
                      </div>
                      <div className="rounded-xl border border-white bg-white/80 px-4 py-2 shadow-sm">
                        <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Rank</p>
                        <p className="text-xl font-bold text-indigo-600">#{report.rank || "-"}</p>
                      </div>
                    </div>
                  </div>

                  <div className="mt-5 grid gap-3 sm:grid-cols-2">
                    <div className="rounded-xl border border-cyan-100 bg-white/80 px-4 py-3">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Student name</p>
                      <p className="mt-1 text-base font-bold text-slate-900">{report.studentName || selectedStudent?.name || "Student details unavailable"}</p>
                    </div>
                    <div className="rounded-xl border border-indigo-100 bg-white/80 px-4 py-3">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Class & section</p>
                      <p className="mt-1 text-base font-bold text-slate-900">{report.className || selectedClassDetails?.className || "Class details unavailable"}{(report.section || selectedClassDetails?.section) ? ` - ${report.section || selectedClassDetails.section}` : ""}</p>
                    </div>
                  </div>
                </div>

                {/* Marks Table */}
                <div className="overflow-x-auto p-6">
                  <table className="min-w-full text-left text-sm">
                    <thead className="bg-slate-50">
                      <tr>
                        <th className="p-3 text-center">#</th>

                        <th className="p-3 text-center">Subject</th>

                        <th className="p-3 text-center">Exam</th>

                        <th className="p-3 text-center">Marks</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-200">
                      {report.results.map((item, index) => (
                        <tr
                          key={item._id}
                          className="hover:bg-slate-50 transition"
                        >
                          <td className="p-3 text-center">{index + 1}</td>

                          <td className="p-3 text-center">
                            {item.subjectId?.subjectName}
                          </td>

                          <td className="p-3 text-center capitalize">
                            {item.examType}
                          </td>

                          <td className="p-3 text-center font-semibold">
                            {item.marksObtained} / {item.maxMarks}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>

                  <div className="border-t border-slate-200 p-6">
                    <h2 className="mb-6 text-2xl font-bold text-slate-900">
                      Result Summary
                    </h2>

                    <div className="grid grid-cols-2 gap-6">
                      <div>
                        <div className="flex justify-between border-b py-2">
                          <span>Total Subjects</span>
                          <span className="font-semibold">
                            {report.totalSubjects}
                          </span>
                        </div>

                        <div className="flex justify-between border-b py-2">
                          <span>Total Obtained</span>
                          <span className="font-semibold">
                            {report.totalObtained}
                          </span>
                        </div>

                        <div className="flex justify-between py-2">
                          <span>Total Maximum</span>
                          <span className="font-semibold">
                            {report.totalMaximum}
                          </span>
                        </div>
                      </div>

                      <div>
                        <div className="flex justify-between border-b py-2">
                          <span>Percentage</span>

                          <span className="font-bold text-slate-900">
                            {report.percentage}
                          </span>
                        </div>

                        <div className="flex justify-between border-b py-2">
                          <span>Grade</span>

                          <span className="font-bold text-emerald-600">
                            {report.grade}
                          </span>
                        </div>

                        <div className="flex justify-between py-2">
                          <span>Class Rank</span>

                          <span className="font-bold">{report.rank}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-center mt-8">
                      <button
                        className="bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-3 rounded-xl"
                        onClick={() => window.print()}
                      >
                        Print Report Card
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </section>
        </main>
      </div>
    </div>
  );
};

export default ReportCard;
