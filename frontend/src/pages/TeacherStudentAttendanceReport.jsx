import {useState, useEffect} from "react";
import { Users, CalendarDays } from "lucide-react";
import { useNotification } from "../components/layout/NotificationProvider";
import axios from "axios";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";
import ModulePageHeader from "../components/layout/ModulePageHeader";
import { formatStudentLabel } from "../utils/studentDisplay";

const TeacherStudentAttendanceReport = () => {
  const [classes, setClasses] = useState([]);
  const { showToast, confirmAction } = useNotification();
  const [students, setStudents] = useState([]);
  const [selectedClass, setSelectedClass] = useState("");
  const [studentId, setStudentId] = useState("");
  const [report, setReport] = useState(null);

  async function fetchClasses() {
    try {
      const token = sessionStorage.getItem("token");
      const res = await axios.get(
        "/api/subjects/teacher-subjects",
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      const uniqueClasses = [
        ...new Map(
          res.data.subjects.map((item) => [item.classId._id, item.classId]),
        ).values(),
      ];
      setClasses(uniqueClasses);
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
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      setStudents(res.data);
    } catch (error) {
      console.log(error);
    }
  };

  const handleViewReport = async () => {
    try {
      if (!studentId) {
        return showToast("Please select a student", "error");
      }
      const token = sessionStorage.getItem("token");
      const res = await axios.get(
        `/api/attendance/student-subject-report/${studentId}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      setReport(res.data);
    } catch (error) {
      console.log(error);
      showToast(error.response?.data?.message, "error");
    }
  };

  useEffect(() => {
    fetchClasses();
  }, []);

  return (
    <div className="flex min-h-screen bg-slate-100">
      <Sidebar />
      <div className="flex-1">
        <Navbar />
        <main className="bg-[linear-gradient(180deg,#f8fafc_0%,#f1f5f9_100%)] p-4 md:p-6 lg:p-8">
          <ModulePageHeader
            eyebrow="Attendance Report"
            title="Student Attendance Report"
            subtitle="View attendance performance for a selected student."
            icon={Users}
            badgeLabel="Report"
            badgeIcon={CalendarDays}
          />

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.35)] mb-6">
            <div className="grid gap-4 md:grid-cols-3">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Select Class
                </label>
                <select
                  value={selectedClass}
                  onChange={(e) => {
                    setSelectedClass(e.target.value);
                    setStudentId("");
                    setReport(null);
                    fetchStudents(e.target.value);
                  }}
                  className="w-full rounded-xl border-slate-200 bg-slate-50 focus:ring-slate-200 border p-3 text-sm text-slate-900"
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
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Select Student
                </label>
                <select
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                  className="w-full rounded-xl border-slate-200 bg-slate-50 focus:ring-slate-200 border p-3 text-sm text-slate-900"
                >
                  <option value="">Select Student</option>
                  {students.map((student) => (
                    <option key={student._id} value={student._id}>
                      {formatStudentLabel(student)}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-end">
                <button
                  onClick={handleViewReport}
                  className="w-full rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
                >
                  View Report
                </button>
              </div>
            </div>
          </section>

          {report && (
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.35)] mb-6">
              <div className="grid gap-4 md:grid-cols-5">
                <div className="rounded-2xl bg-slate-50 p-4">
                  <p className="text-xs uppercase tracking-[0.24em] text-slate-400">
                    Student
                  </p>
                  <p className="mt-3 text-xl font-semibold text-slate-900">
                    {report.student}
                  </p>
                </div>
                <div className="rounded-2xl bg-slate-50 p-4">
                  <p className="text-xs uppercase tracking-[0.24em] text-slate-400">
                    Total Classes
                  </p>
                  <p className="mt-3 text-xl font-semibold text-slate-900">
                    {report.overall.totalClasses}
                  </p>
                </div>
                <div className="rounded-2xl bg-slate-50 p-4">
                  <p className="text-xs uppercase tracking-[0.24em] text-slate-400">
                    Present
                  </p>
                  <p className="mt-3 text-xl font-semibold text-green-700">
                    {report.overall.present}
                  </p>
                </div>
                <div className="rounded-2xl bg-slate-50 p-4">
                  <p className="text-xs uppercase tracking-[0.24em] text-slate-400">
                    Absent
                  </p>
                  <p className="mt-3 text-xl font-semibold text-red-700">
                    {report.overall.absent}
                  </p>
                </div>
                <div className="rounded-2xl bg-slate-50 p-4">
                  <p className="text-xs uppercase tracking-[0.24em] text-slate-400">
                    Attendance %
                  </p>
                  <p className="mt-3 text-xl font-semibold text-slate-900">
                    {report.overall.percentage}
                  </p>
                </div>
              </div>
            </section>
          )}

          {report && (
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.35)] overflow-x-auto">
              <table className="min-w-full text-sm text-slate-700">
                <thead className="bg-slate-50 text-left text-slate-700">
                  <tr>
                    <th className="border px-4 py-3">Subject</th>
                    <th className="border px-4 py-3">Present</th>
                    <th className="border px-4 py-3">Absent</th>
                    <th className="border px-4 py-3">Attendance %</th>
                  </tr>
                </thead>
                <tbody>
                  {report.subjects.map((subject) => (
                    <tr key={subject.subjectId} className="hover:bg-slate-50">
                      <td className="border px-4 py-3">
                        {subject.subjectName}
                      </td>
                      <td className="border px-4 py-3 text-green-700 font-semibold">
                        {subject.present}
                      </td>
                      <td className="border px-4 py-3 text-red-700 font-semibold">
                        {subject.absent}
                      </td>
                      <td className="border px-4 py-3">
                        <span className="inline-flex rounded-full bg-amber-100 px-3 py-1 text-sm font-semibold text-amber-700">
                          {subject.percentage}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </section>
          )}
        </main>
      </div>
    </div>
  );
};

export default TeacherStudentAttendanceReport;
