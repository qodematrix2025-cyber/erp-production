import { useEffect, useState } from "react";
import axios from "axios";
import { CalendarCheck2, ClipboardCheck, GraduationCap } from "lucide-react";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";
import ModulePageHeader from "../components/layout/ModulePageHeader";

const MyAttendance = () => {
  const [attendance, setAttendance] = useState({
    attendanceRecords: [],
  });

  async function fetchAttendance() {
    try {
      const token = sessionStorage.getItem("token");

      const res = await axios.get(
        "/api/attendance/my-attendance",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      setAttendance(res.data);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchAttendance();
  }, []);

  return (
    <div className="flex min-h-screen bg-slate-100">
      <Sidebar />

      <div className="flex-1">
        <Navbar />

        <main className="bg-[linear-gradient(180deg,#f8fafc_0%,#f1f5f9_100%)] p-4 md:p-6 lg:p-8">
          <ModulePageHeader
            eyebrow="Attendance"
            title="My Attendance"
            subtitle="Track your class presence, subject-wise performance, and attendance history."
            icon={CalendarCheck2}
            badgeLabel="Student snapshot"
          />

          {attendance && (
            <section className="mb-6 grid gap-4 md:grid-cols-2 xl:grid-cols-4">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)]">
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">
                  Total Classes
                </p>
                <p className="mt-3 text-2xl font-bold text-slate-900">
                  {attendance.totalClasses}
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)]">
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">
                  Present Classes
                </p>
                <p className="mt-3 text-2xl font-bold text-emerald-600">
                  {attendance.presentClasses}
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)]">
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">
                  Absent Classes
                </p>
                <p className="mt-3 text-2xl font-bold text-rose-600">
                  {attendance.absentClasses}
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)]">
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">
                  Attendance %
                </p>
                <p className="mt-3 text-2xl font-bold text-sky-600">
                  {attendance.attendancePercentage}
                </p>
              </div>
            </section>
          )}

          <section className="mb-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)]">
            <div className="flex items-center gap-3 border-b border-slate-200 px-4 py-4 md:px-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white">
                <ClipboardCheck size={18} />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-slate-900">
                  Subject-wise Attendance
                </h2>
                <p className="text-sm text-slate-500">
                  Attendance split by subject for the active academic term.
                </p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Subject</th>
                    <th className="px-4 py-3 font-semibold">Total Classes</th>
                    <th className="px-4 py-3 font-semibold">Present</th>
                    <th className="px-4 py-3 font-semibold">Absent</th>
                    <th className="px-4 py-3 font-semibold">Attendance %</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-200 bg-white">
                  {attendance.subjectAttendance?.map((subject) => (
                    <tr
                      key={subject.subjectId}
                      className="transition duration-200 hover:bg-slate-50/80"
                    >
                      <td className="px-4 py-3 text-slate-800">
                        {subject.subjectName}
                      </td>

                      <td className="px-4 py-3 text-slate-700">
                        {subject.totalClasses}
                      </td>

                      <td className="px-4 py-3 font-semibold text-emerald-600">
                        {subject.present}
                      </td>

                      <td className="px-4 py-3 font-semibold text-rose-600">
                        {subject.absent}
                      </td>

                      <td className="px-4 py-3 text-slate-700">
                        <span className="inline-flex items-center rounded-full bg-sky-50 px-3 py-1 text-xs font-semibold text-sky-700">
                          {subject.percentage}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)]">
            <div className="flex items-center gap-3 border-b border-slate-200 px-4 py-4 md:px-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white">
                <GraduationCap size={18} />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-slate-900">
                  Attendance History
                </h2>
                <p className="text-sm text-slate-500">
                  Daily attendance trail for the current academic schedule.
                </p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Date</th>
                    <th className="px-4 py-3 font-semibold">Student ID</th>
                    <th className="px-4 py-3 font-semibold">Roll No.</th>
                    <th className="px-4 py-3 font-semibold">Subject</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-200 bg-white">
                  {attendance.attendanceRecords?.length > 0 ? (
                    attendance.attendanceRecords.map((item) => (
                      <tr
                        key={item._id}
                        className="transition duration-200 hover:bg-slate-50/80"
                      >
                        <td className="px-4 py-3 text-slate-700">
                          {new Date(item.date).toLocaleDateString("en-IN")}
                        </td>

                        <td className="px-4 py-3 font-mono text-xs font-semibold text-indigo-700">
                          {item.studentId?.studentUniqueId || "Pending"}
                        </td>

                        <td className="px-4 py-3 text-slate-700">
                          {item.studentId?.rollNo || "Pending"}
                        </td>

                        <td className="px-4 py-3 text-slate-700">
                          {item.subjectId?.subjectName || "N/A"}
                        </td>

                        <td className="px-4 py-3 text-center">
                          {item.status === "present" ? (
                            <span className="inline-flex items-center rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                              Present
                            </span>
                          ) : (
                            <span className="inline-flex items-center rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700">
                              Absent
                            </span>
                          )}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan="5"
                        className="px-4 py-10 text-center text-slate-500"
                      >
                        No Attendance Records Found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
};

export default MyAttendance;
