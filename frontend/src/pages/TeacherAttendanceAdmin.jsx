import Select from "react-select";
import { useEffect, useState } from "react";
import { Users, CalendarDays } from "lucide-react";
import axios from "axios";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";
import ModulePageHeader from "../components/layout/ModulePageHeader";

const TeacherAttendanceAdmin = () => {
  const [attendance, setAttendance] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [selectedTeacher, setSelectedTeacher] = useState(null);
  const [selectedDate, setSelectedDate] = useState("");

  const fetchTeachers = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get("/api/auth/teachers", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setTeachers(res.data);
    } catch (error) {
      console.log(error);
    }
  };

  const fetchAttendance = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(
        "/api/attendance/teachers",
        {
          headers: { Authorization: `Bearer ${token}` },
          params: {
            teacherId: selectedTeacher?.value || "",
            date: selectedDate,
          },
        },
      );
      setAttendance(res.data.attendance);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchTeachers();
    fetchAttendance();
  }, []);

  const presentCount = attendance.filter(
    (item) => item.status === "present",
  ).length;
  const lateCount = attendance.filter((item) => item.status === "late").length;

  return (
    <div className="flex min-h-screen bg-slate-100">
      <Sidebar />
      <div className="flex-1">
        <Navbar />
        <main className="bg-[linear-gradient(180deg,#f8fafc_0%,#f1f5f9_100%)] p-4 md:p-6 lg:p-8">
          <ModulePageHeader
            eyebrow="Teacher Attendance"
            title="Teacher Attendance Overview"
            subtitle="Search and review teacher attendance records with date filtering."
            icon={Users}
            badgeLabel="Admin"
            badgeIcon={CalendarDays}
          />

          <section className="grid gap-4 md:grid-cols-3 mb-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.35)]">
              <p className="text-xs uppercase tracking-[0.24em] text-slate-400">
                Records
              </p>
              <p className="mt-3 text-3xl font-semibold text-slate-900">
                {attendance.length}
              </p>
              <p className="mt-2 text-sm text-slate-500">
                Total teacher check-ins
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.35)]">
              <p className="text-xs uppercase tracking-[0.24em] text-slate-400">
                Present
              </p>
              <p className="mt-3 text-3xl font-semibold text-green-700">
                {presentCount}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.35)]">
              <p className="text-xs uppercase tracking-[0.24em] text-slate-400">
                Late
              </p>
              <p className="mt-3 text-3xl font-semibold text-yellow-700">
                {lateCount}
              </p>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.35)] mb-6">
            <div className="grid gap-4 md:grid-cols-3">
              <Select
                options={[
                  { value: "", label: "All Teachers" },
                  ...teachers.map((teacher) => ({
                    value: teacher._id,
                    label: `${teacher.name} (${teacher.email})`,
                  })),
                ]}
                value={selectedTeacher}
                onChange={(selected) => setSelectedTeacher(selected)}
                placeholder="Search Teacher..."
                isSearchable
                className="react-select-container"
                classNamePrefix="react-select"
              />
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="rounded-xl border-slate-200 bg-slate-50 focus:ring-slate-200 border p-3 text-sm text-slate-900"
              />
              <button
                onClick={fetchAttendance}
                className="rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
              >
                Search
              </button>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.35)] overflow-x-auto">
            <table className="min-w-full text-sm text-slate-700">
              <thead className="bg-slate-50 text-left text-slate-700">
                <tr>
                  <th className="border px-4 py-3">Teacher</th>
                  <th className="border px-4 py-3">Status</th>
                  <th className="border px-4 py-3">Check In</th>
                  <th className="border px-4 py-3">Check Out</th>
                  <th className="border px-4 py-3">Working Hours</th>
                  <th className="border px-4 py-3">Date</th>
                </tr>
              </thead>
              <tbody>
                {attendance.map((record) => {
                  const workingHours =
                    record.checkIn && record.checkOut
                      ? (() => {
                          const diff =
                            new Date(record.checkOut) -
                            new Date(record.checkIn);
                          const h = Math.floor(diff / (1000 * 60 * 60));
                          const m = Math.floor(
                            (diff % (1000 * 60 * 60)) / (1000 * 60),
                          );
                          return `${h}h ${m}m`;
                        })()
                      : "--";

                  return (
                    <tr key={record._id} className="hover:bg-slate-50">
                      <td className="border px-4 py-3">
                        {record.teacherId?.name}
                      </td>
                      <td className="border px-4 py-3">
                        <span
                          className={`inline-flex rounded-full px-3 py-1 text-sm font-semibold ${record.status === "late" ? "bg-yellow-100 text-yellow-700" : "bg-green-100 text-green-700"}`}
                        >
                          {record.status === "late" ? "Late" : "Present"}
                        </span>
                      </td>
                      <td className="border px-4 py-3">
                        {record.checkIn
                          ? new Date(record.checkIn).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                            })
                          : "--"}
                      </td>
                      <td className="border px-4 py-3">
                        {record.checkOut
                          ? new Date(record.checkOut).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                            })
                          : "--"}
                      </td>
                      <td className="border px-4 py-3">{workingHours}</td>
                      <td className="border px-4 py-3">
                        {new Date(record.date).toLocaleDateString("en-GB", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {attendance.length === 0 && (
              <p className="py-6 text-center text-slate-500">
                No teacher attendance found.
              </p>
            )}
          </section>
        </main>
      </div>
    </div>
  );
};

export default TeacherAttendanceAdmin;
