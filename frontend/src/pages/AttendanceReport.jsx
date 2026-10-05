import { useState, useEffect } from "react";
import axios from "axios";
import {
  AlertCircle,
  BarChart3,
  CalendarRange,
  CheckCircle2,
  Eye,
  GraduationCap,
  X,
} from "lucide-react";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";
import ModulePageHeader from "../components/layout/ModulePageHeader";

const AttendanceReport = () => {
  const [classes, setClasses] = useState([]);
  const [classId, setClassId] = useState("");
  const [report, setReport] = useState([]);
  const [selectedReport, setSelectedReport] = useState(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isDetailLoading, setIsDetailLoading] = useState(false);
  const [toast, setToast] = useState(null);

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

  useEffect(() => {
    if (!toast) {
      return undefined;
    }

    const timer = setTimeout(() => {
      setToast(null);
    }, 3200);

    return () => clearTimeout(timer);
  }, [toast]);

  const showToast = (message, type = "error") => {
    setToast({ message, type });
  };

  const handleGetReport = async () => {
    try {
      if (!classId) {
        showToast("Please select a class", "error");
        return;
      }

      setIsLoading(true);
      setHasSearched(false);
      setReport([]);
      setSelectedReport(null);

      const token = sessionStorage.getItem("token");

      const res = await axios.get(
        `/api/attendance/class-report/${classId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      setReport(res.data);
      setHasSearched(true);
    } catch (error) {
      console.log(error);
      showToast(
        error.response?.data?.message ||
          "Unable to load the attendance report.",
        "error",
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleViewDetails = async (studentId) => {
    try {
      setIsDetailLoading(true);
      setSelectedReport(null);

      const token = sessionStorage.getItem("token");

      const res = await axios.get(
        `/api/attendance/student-subject-report/${studentId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      setSelectedReport(res.data);
    } catch (error) {
      console.log(error);
      showToast(
        error.response?.data?.message ||
          "No attendance records found for this student.",
        "error",
      );
    } finally {
      setIsDetailLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-100">
      <Sidebar />

      <div className="flex-1">
        <Navbar />

        <main className="bg-[linear-gradient(180deg,#f8fafc_0%,#f1f5f9_100%)] p-4 md:p-6 lg:p-8">
          <ModulePageHeader
            eyebrow="Attendance"
            title="Class Attendance Report"
            subtitle="Review attendance performance across the selected class."
            icon={BarChart3}
            badgeLabel="Report center"
          />

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)] md:p-6">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white">
                <GraduationCap size={18} />
              </div>

              <div>
                <h2 className="text-lg font-semibold text-slate-900">
                  Select Class
                </h2>
                <p className="text-sm text-slate-500">
                  Choose a class to generate the attendance summary.
                </p>
              </div>
            </div>

            <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_auto] md:items-end">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-700">
                  Class
                </label>

                <select
                  value={classId}
                  onChange={(e) => {
                    setClassId(e.target.value);
                    setHasSearched(false);
                    setReport([]);
                    setSelectedReport(null);
                    setIsLoading(false);
                  }}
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

              <button
                type="button"
                onClick={handleGetReport}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-[0_12px_24px_-14px_rgba(15,23,42,0.8)] transition duration-200 hover:-translate-y-0.5 hover:bg-slate-800"
              >
                <CalendarRange size={16} />
                View Attendance
              </button>
            </div>
          </section>

          {isLoading && (
            <section className="mt-6 rounded-2xl border border-slate-200 bg-white px-4 py-10 text-center shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)]">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
                <CalendarRange size={18} />
              </div>
              <p className="mt-4 text-base font-semibold text-slate-700">
                Loading attendance report...
              </p>
            </section>
          )}

          {!isLoading && hasSearched && report.length > 0 && (
            <section className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)]">
              <div className="overflow-x-auto">
                <table className="min-w-full text-left text-sm">
                  <thead className="bg-slate-50 text-slate-600">
                    <tr>
                      <th className="px-4 py-3 font-semibold">Student</th>
                      <th className="px-4 py-3 font-semibold">Student ID</th>
                      <th className="px-4 py-3 font-semibold">Roll No.</th>
                      <th className="px-4 py-3 font-semibold">Total Classes</th>
                      <th className="px-4 py-3 font-semibold">Present</th>
                      <th className="px-4 py-3 font-semibold">Absent</th>
                      <th className="px-4 py-3 font-semibold">Attendance %</th>
                      <th className="px-4 py-3 font-semibold">Action</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-200 bg-white">
                    {report.map((student, index) => (
                      <tr
                        key={index}
                        className="transition duration-200 hover:bg-slate-50/80"
                      >
                        <td className="px-4 py-3 font-medium text-slate-800">
                          {student.student}
                        </td>

                        <td className="px-4 py-3 font-mono text-xs font-semibold text-indigo-700">
                          {student.studentUniqueId || "Pending"}
                        </td>

                        <td className="px-4 py-3 text-slate-600">
                          {student.rollNo || "Pending"}
                        </td>

                        <td className="px-4 py-3 text-slate-600">
                          {student.totalClasses}
                        </td>

                        <td className="px-4 py-3 font-semibold text-emerald-600">
                          {student.present}
                        </td>

                        <td className="px-4 py-3 font-semibold text-rose-600">
                          {student.absent}
                        </td>

                        <td className="px-4 py-3">
                          <span className="inline-flex items-center rounded-full bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-700">
                            {student.attendancePercentage}
                          </span>
                        </td>

                        <td className="px-4 py-3">
                          <button
                            onClick={() => handleViewDetails(student.studentId)}
                            disabled={isDetailLoading}
                            className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-3 py-2 text-xs font-semibold text-white transition duration-200 hover:-translate-y-0.5 hover:bg-sky-700 disabled:cursor-not-allowed disabled:opacity-70"
                          >
                            <Eye size={14} />
                            {isDetailLoading ? "Loading..." : "View"}
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {!isLoading && hasSearched && classId && report.length === 0 && (
            <section className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-4 py-10 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-slate-500 shadow-sm">
                <BarChart3 size={18} />
              </div>
              <p className="mt-4 text-base font-semibold text-slate-700">
                No attendance records found for this class.
              </p>
              <p className="mt-1 text-sm text-slate-500">
                Try another class to load the report data.
              </p>
            </section>
          )}
        </main>

        {toast && (
          <div className="fixed right-4 top-4 z-[60] max-w-sm rounded-2xl border border-slate-200 bg-white p-3 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)]">
            <div className="flex items-start gap-3">
              <div
                className={`flex h-9 w-9 items-center justify-center rounded-xl ${
                  toast.type === "success"
                    ? "bg-emerald-50 text-emerald-600"
                    : "bg-rose-50 text-rose-600"
                }`}
              >
                {toast.type === "success" ? (
                  <CheckCircle2 size={18} />
                ) : (
                  <AlertCircle size={18} />
                )}
              </div>

              <div className="pt-0.5">
                <p className="text-sm font-semibold text-slate-800">
                  {toast.type === "success" ? "Success" : "Notice"}
                </p>
                <p className="text-sm text-slate-600">{toast.message}</p>
              </div>
            </div>
          </div>
        )}

        {selectedReport && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
            <div className="w-full max-w-5xl rounded-2xl border border-slate-200 bg-white shadow-[0_30px_80px_-32px_rgba(15,23,42,0.75)]">
              <div className="flex items-start justify-between gap-4 border-b border-slate-200 px-5 py-4 md:px-6">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-slate-400">
                    Attendance summary
                  </p>
                  <h2 className="mt-1 text-2xl font-semibold tracking-tight text-slate-900">
                    {selectedReport.student}
                  </h2>
                </div>

                <button
                  onClick={() => setSelectedReport(null)}
                  className="flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 bg-white text-slate-500 transition duration-200 hover:border-slate-300 hover:text-slate-800"
                >
                  <X size={18} />
                </button>
              </div>

              <div className="px-5 py-5 md:px-6 md:py-6">
                <h3 className="text-lg font-semibold text-slate-900">
                  Overall Attendance Summary
                </h3>

                <div className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                  <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                    <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">
                      Total Classes
                    </p>
                    <h3 className="mt-2 text-2xl font-bold text-slate-900">
                      {selectedReport.overall.totalClasses}
                    </h3>
                  </div>

                  <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                    <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">
                      Overall Present
                    </p>
                    <h3 className="mt-2 text-2xl font-bold text-emerald-600">
                      {selectedReport.overall.present}
                    </h3>
                  </div>

                  <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                    <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">
                      Overall Absent
                    </p>
                    <h3 className="mt-2 text-2xl font-bold text-rose-600">
                      {selectedReport.overall.absent}
                    </h3>
                  </div>

                  <div className="rounded-2xl border border-sky-200 bg-sky-50 p-4">
                    <p className="text-xs font-semibold uppercase tracking-[0.24em] text-sky-500">
                      Final Attendance
                    </p>
                    <h3 className="mt-2 text-2xl font-bold text-sky-700">
                      {selectedReport.overall.percentage}
                    </h3>
                  </div>
                </div>

                <h3 className="mt-8 text-lg font-semibold text-slate-900">
                  Subject-wise Attendance
                </h3>

                <div className="mt-4 overflow-hidden rounded-2xl border border-slate-200">
                  <div className="overflow-x-auto">
                    <table className="min-w-full text-left text-sm">
                      <thead className="bg-slate-50 text-slate-600">
                        <tr>
                          <th className="px-4 py-3 font-semibold">Subject</th>
                          <th className="px-4 py-3 font-semibold">
                            Total Classes
                          </th>
                          <th className="px-4 py-3 font-semibold">Present</th>
                          <th className="px-4 py-3 font-semibold">Absent</th>
                          <th className="px-4 py-3 font-semibold">
                            Percentage
                          </th>
                        </tr>
                      </thead>

                      <tbody className="divide-y divide-slate-200 bg-white">
                        {selectedReport.subjects.map((subject) => (
                          <tr
                            key={subject.subjectId}
                            className="transition duration-200 hover:bg-slate-50/80"
                          >
                            <td className="px-4 py-3 font-medium text-slate-800">
                              {subject.subjectName}
                            </td>

                            <td className="px-4 py-3 text-slate-600">
                              {subject.totalClasses}
                            </td>

                            <td className="px-4 py-3 font-semibold text-emerald-600">
                              {subject.present}
                            </td>

                            <td className="px-4 py-3 font-semibold text-rose-600">
                              {subject.absent}
                            </td>

                            <td className="px-4 py-3">
                              <span className="inline-flex items-center rounded-full bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-700">
                                {subject.percentage}
                              </span>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                <div className="mt-6 flex justify-end">
                  <button
                    onClick={() => setSelectedReport(null)}
                    className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:bg-slate-50"
                  >
                    Close
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AttendanceReport;
