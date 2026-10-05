import { useEffect, useState } from "react";
import axios from "axios";
import { BarChart3, Clock4, ShieldCheck } from "lucide-react";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";
import ModulePageHeader from "../components/layout/ModulePageHeader";

const ParentAttendance = () => {
  const [attendance, setAttendance] = useState([]);
  const [subjectAttendance, setSubjectAttendance] = useState([]);
  const [summary, setSummary] = useState({
    attendancePercentage: 0,
    totalClasses: 0,
    present: 0,
    absent: 0,
  });

  async function fetchAttendance() {
    try {
      const token = sessionStorage.getItem("token");
      const res = await axios.get("/api/parents/attendance", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setAttendance(res.data.attendance);
      setSubjectAttendance(res.data.subjectAttendance);
      setSummary({
        attendancePercentage: res.data.attendancePercentage,
        totalClasses: res.data.totalClasses,
        present: res.data.present,
        absent: res.data.absent,
      });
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
            title="Child Attendance"
            subtitle="Monitor your child's daily attendance and subject-wise performance."
            icon={BarChart3}
            badgeLabel="Attendance"
            badgeIcon={ShieldCheck}
          />

          <section className="mt-6 grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)]">
              <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Total Classes</p>
              <p className="mt-3 text-3xl font-semibold text-slate-900">{summary.totalClasses}</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)]">
              <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Present</p>
              <p className="mt-3 text-3xl font-semibold text-emerald-700">{summary.present}</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)]">
              <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Absent</p>
              <p className="mt-3 text-3xl font-semibold text-rose-600">{summary.absent}</p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)]">
              <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Attendance %</p>
              <p className="mt-3 text-3xl font-semibold text-slate-900">{summary.attendancePercentage}%</p>
            </div>
          </section>

          <section className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)]">
            <div className="border-b border-slate-200 px-4 py-4 md:px-5">
              <h2 className="text-lg font-semibold text-slate-900">Subject-wise Attendance</h2>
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
                  {subjectAttendance.length > 0 ? (
                    subjectAttendance.map((subject) => (
                      <tr key={subject.subjectId} className="transition duration-200 hover:bg-slate-50/80">
                        <td className="px-4 py-3 text-slate-700">{subject.subjectName}</td>
                        <td className="px-4 py-3 text-slate-600">{subject.totalClasses}</td>
                        <td className="px-4 py-3 text-emerald-700 font-semibold">{subject.present}</td>
                        <td className="px-4 py-3 text-rose-700 font-semibold">{subject.absent}</td>
                        <td className="px-4 py-3">
                          <span className="inline-flex rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-indigo-700">{subject.percentage}%</span>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="5" className="px-4 py-10 text-center text-slate-500">No Subject Attendance Found</td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>

          <section className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)]">
            <div className="border-b border-slate-200 px-4 py-4 md:px-5">
              <h2 className="text-lg font-semibold text-slate-900">Attendance History</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Date</th>
                    <th className="px-4 py-3 font-semibold">Student ID</th>
                    <th className="px-4 py-3 font-semibold">Roll No.</th>
                    <th className="px-4 py-3 font-semibold">Subject</th>
                    <th className="px-4 py-3 font-semibold">Teacher</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white">
                  {attendance.length > 0 ? (
                    attendance.map((item) => (
                      <tr key={item._id} className="transition duration-200 hover:bg-slate-50/80">
                        <td className="px-4 py-3 text-slate-600">{new Date(item.date).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}</td>
                        <td className="px-4 py-3 font-mono text-xs font-semibold text-indigo-700">{item.studentId?.studentUniqueId || "Pending"}</td>
                        <td className="px-4 py-3 text-slate-600">{item.studentId?.rollNo || "Pending"}</td>
                        <td className="px-4 py-3 text-indigo-600 font-semibold">{item.subjectId?.subjectName}</td>
                        <td className="px-4 py-3 text-slate-600">{item.teacherId?.name}</td>
                        <td className="px-4 py-3">
                          <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${item.status === "present" ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"}`}>
                            {item.status === "present" ? "Present" : "Absent"}
                          </span>
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="6" className="px-4 py-10 text-center text-slate-500">No attendance records found</td>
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

export default ParentAttendance;
