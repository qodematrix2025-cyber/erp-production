import { useEffect, useState } from "react";
import { Activity, CalendarDays } from "lucide-react";
import axios from "axios";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";
import ModulePageHeader from "../components/layout/ModulePageHeader";

const TeacherAttendanceRecords = () => {
  const [attendance, setAttendance] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
  const [searched, setSearched] = useState(false);

  async function fetchAttendanceHistory() {
    try {
      const token = sessionStorage.getItem("token");
      const res = await axios.get(
        "/api/attendance/teacher-records",
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      setAttendance(res.data.attendance);
    } catch (error) {
      console.log(error);
    }
  };

  const searchAttendance = async () => {
    try {
      const token = sessionStorage.getItem("token");
      const res = await axios.get(
        "/api/attendance/teacher-records",
        {
          headers: { Authorization: `Bearer ${token}` },
          params: {
            classId: selectedClass,
            subjectId: selectedSubject,
            date: selectedDate,
          },
        },
      );
      setAttendance(res.data.attendance);
    } catch (error) {
      console.log(error);
    }
  };

  async function fetchSubjects() {
    try {
      const token = sessionStorage.getItem("token");
      const res = await axios.get(
        "/api/subjects/teacher-subjects",
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      setSubjects(res.data.subjects);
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

  useEffect(() => {
    fetchAttendanceHistory();
    fetchSubjects();
  }, []);

  const isFiltered =
    searched && selectedClass && selectedSubject && selectedDate;
  const totalStudents = attendance.length;
  const presentStudents = attendance.filter(
    (a) => a.status === "present",
  ).length;
  const absentStudents = attendance.filter((a) => a.status === "absent").length;
  const selectedClassObj = classes.find((cls) => cls._id === selectedClass);
  const selectedSubjectObj = subjects.find(
    (sub) => sub._id === selectedSubject,
  );

  return (
    <div className="flex min-h-screen bg-slate-100">
      <Sidebar />
      <div className="flex-1">
        <Navbar />
        <main className="bg-[linear-gradient(180deg,#f8fafc_0%,#f1f5f9_100%)] p-4 md:p-6 lg:p-8">
          <ModulePageHeader
            eyebrow="Attendance History"
            title="Student Attendance Records"
            subtitle="Filter past attendance by class, subject, and date."
            icon={Activity}
            badgeLabel="Records"
            badgeIcon={CalendarDays}
          />

          <section className="grid gap-4 md:grid-cols-3 mb-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.35)]">
              <p className="text-xs uppercase tracking-[0.24em] text-slate-400">
                Total records
              </p>
              <p className="mt-3 text-3xl font-semibold text-slate-900">
                {totalStudents}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.35)]">
              <p className="text-xs uppercase tracking-[0.24em] text-slate-400">
                Present
              </p>
              <p className="mt-3 text-3xl font-semibold text-green-700">
                {presentStudents}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.35)]">
              <p className="text-xs uppercase tracking-[0.24em] text-slate-400">
                Absent
              </p>
              <p className="mt-3 text-3xl font-semibold text-red-700">
                {absentStudents}
              </p>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.35)] mb-6">
            <div className="grid gap-4 md:grid-cols-4">
              <select
                value={selectedClass}
                onChange={(e) => {
                  setSelectedClass(e.target.value);
                  setSelectedSubject("");
                  setSelectedDate("");
                  setSearched(false);
                }}
                className="rounded-xl border-slate-200 bg-slate-50 focus:ring-slate-200 border p-3 text-sm text-slate-900"
              >
                <option value="">Select Class</option>
                {classes.map((cls) => (
                  <option key={cls._id} value={cls._id}>
                    {cls.className} - {cls.section}
                  </option>
                ))}
              </select>
              <select
                value={selectedSubject}
                disabled={!selectedClass}
                onChange={(e) => {
                  setSelectedSubject(e.target.value);
                  setSearched(false);
                }}
                className="rounded-xl border-slate-200 bg-slate-50 focus:ring-slate-200 border p-3 text-sm text-slate-900"
              >
                <option value="">Select Subject</option>
                {subjects
                  .filter(
                    (subject) =>
                      !selectedClass || subject.classId._id === selectedClass,
                  )
                  .map((subject) => (
                    <option key={subject._id} value={subject._id}>
                      {subject.subjectName}
                    </option>
                  ))}
              </select>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => {
                  setSelectedDate(e.target.value);
                  setSearched(false);
                }}
                className="rounded-xl border-slate-200 bg-slate-50 focus:ring-slate-200 border p-3 text-sm text-slate-900"
              />
              <button
                onClick={() => {
                  setSearched(true);
                  searchAttendance();
                }}
                disabled={!selectedClass || !selectedSubject || !selectedDate}
                className={`rounded-xl text-sm font-semibold text-white transition ${
                  !selectedClass || !selectedSubject || !selectedDate
                    ? "bg-slate-300 cursor-not-allowed"
                    : "bg-slate-900 hover:bg-slate-800"
                } px-4 py-3`}
              >
                Search
              </button>
            </div>
          </section>

          {isFiltered && (
            <section className="rounded-2xl border border-slate-200 bg-slate-50 p-4 text-slate-700 mb-6">
              <p className="text-sm">
                Showing results for{" "}
                <span className="font-semibold">
                  {selectedClassObj?.className} - {selectedClassObj?.section}
                </span>
                , subject{" "}
                <span className="font-semibold">
                  {selectedSubjectObj?.subjectName}
                </span>
                , date{" "}
                <span className="font-semibold">
                  {new Date(selectedDate).toLocaleDateString("en-GB", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  })}
                </span>
                .
              </p>
            </section>
          )}

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.35)] overflow-x-auto">
            <table className="min-w-full text-sm text-slate-700">
              <thead className="bg-slate-50 text-left text-slate-700">
                <tr>
                  <th className="border px-4 py-3">Student</th>
                  <th className="border px-4 py-3">Student ID</th>
                  <th className="border px-4 py-3">Roll No.</th>
                  {!isFiltered && <th className="border px-4 py-3">Subject</th>}
                  {!isFiltered && <th className="border px-4 py-3">Class</th>}
                  <th className="border px-4 py-3">Status</th>
                  {!isFiltered && <th className="border px-4 py-3">Date</th>}
                </tr>
              </thead>
              <tbody>
                {attendance.map((record) => (
                  <tr
                    key={record._id}
                    className="border-b last:border-b-0 hover:bg-slate-50"
                  >
                    <td className="border px-4 py-3">
                      {record.studentId?.name}
                    </td>
                    <td className="border px-4 py-3 font-mono text-xs font-semibold text-indigo-700">
                      {record.studentId?.studentUniqueId || "Pending"}
                    </td>
                    <td className="border px-4 py-3">
                      {record.studentId?.rollNo || "Pending"}
                    </td>
                    {!isFiltered && (
                      <td className="border px-4 py-3">
                        {record.subjectId?.subjectName}
                      </td>
                    )}
                    {!isFiltered && (
                      <td className="border px-4 py-3">
                        {record.classId?.className} - {record.classId?.section}
                      </td>
                    )}
                    <td className="border px-4 py-3">
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-sm font-semibold ${record.status === "present" ? "bg-green-100 text-green-700" : "bg-red-100 text-red-700"}`}
                      >
                        {record.status === "present" ? "Present" : "Absent"}
                      </span>
                    </td>
                    {!isFiltered && (
                      <td className="border px-4 py-3">
                        {new Date(record.date).toLocaleDateString("en-GB")}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
            {attendance.length === 0 && (
              <p className="py-6 text-center text-slate-500">
                No attendance records found.
              </p>
            )}
          </section>
        </main>
      </div>
    </div>
  );
};

export default TeacherAttendanceRecords;
