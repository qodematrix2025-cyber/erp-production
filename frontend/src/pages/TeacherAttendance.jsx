import {useState, useEffect} from "react";
import { CalendarDays } from "lucide-react";
import { useNotification } from "../components/layout/NotificationProvider";
import axios from "axios";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";
import ModulePageHeader from "../components/layout/ModulePageHeader";
import { formatStudentLabel } from "../utils/studentDisplay";

const TeacherAttendance = () => {
  const [subjectId, setSubjectId] = useState("");
  const { showToast, confirmAction } = useNotification();
  const [classId, setClassId] = useState("");
  const [attendance, setAttendance] = useState([]);
  const [filteredSubjects, setFilteredSubjects] = useState([]);
  const [students, setStudents] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isSaving, setIsSaving] = useState(false);

  const classes = [
    ...new Map(
      subjects.map((subject) => [subject.classId._id, subject.classId]),
    ).values(),
  ];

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
    } catch (error) {
      showToast(error.response?.data?.message || "Unable to load your subjects.", "error");
    }
  };

  async function fetchStudentsByClass(classId) {
    if (!classId) return;

    try {
      setIsLoading(true);
      const token = sessionStorage.getItem("token");
      const res = await axios.get(
        `/api/auth/students/class/${classId}`,
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      setStudents(res.data);
      setAttendance(
        res.data.map((student) => ({
          studentId: student._id,
          status: "present",
        })),
      );
    } catch (error) {
      setStudents([]);
      setAttendance([]);
      showToast(error.response?.data?.message || "Unable to load students.", "error");
    } finally {
      setIsLoading(false);
    }
  };

  

useEffect(() => {
    fetchSubjects();
  }, []);

  const handleMarkAttendance = async () => {
    if (!classId || !subjectId || attendance.length !== students.length) {
      showToast("Select a subject and mark attendance for every student.", "error");
      return;
    }

    try {
      setIsSaving(true);
      const token = sessionStorage.getItem("token");
      await axios.post(
        "/api/attendance/mark",
        { classId, subjectId, attendance },
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      showToast("Attendance saved successfully.");
    } catch (error) {
      console.log(error);
      showToast(error.response?.data?.message, "error");
    } finally {
      setIsSaving(false);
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
            title="Take Attendance"
            subtitle="Mark student attendance for the selected class and subject."
            icon={CalendarDays}
            badgeLabel="Teacher"
          />

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.35)]">
            <div className="grid gap-4 md:grid-cols-2">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Select Class
                </label>
                <select
                  value={classId}
                  onChange={(e) => {
                    const selectedClass = e.target.value;
                    setClassId(selectedClass);
                    setSubjectId("");
                    setStudents([]);
                    setAttendance([]);
                    setFilteredSubjects(
                      subjects.filter(
                        (subject) => subject.classId._id === selectedClass,
                      ),
                    );
                    fetchStudentsByClass(selectedClass);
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
                  Select Subject
                </label>
                <select
                  value={subjectId}
                  onChange={(e) => setSubjectId(e.target.value)}
                  disabled={!classId}
                  className="w-full rounded-xl border-slate-200 bg-slate-50 focus:ring-slate-200 border p-3 text-sm text-slate-900"
                >
                  <option value="">Select Subject</option>
                  {filteredSubjects.map((subject) => (
                    <option key={subject._id} value={subject._id}>
                      {subject.subjectName}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {isLoading && <p className="mt-6 text-sm text-slate-500">Loading students...</p>}

            {!isLoading && students.length > 0 && (
              <div className="mt-6 space-y-4">
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                    <div>
                      <p className="text-sm font-semibold text-slate-700">Attendance roster</p>
                      <p className="text-sm text-slate-500">
                        Select attendance status for each student before saving.
                      </p>
                    </div>
                    <div className="flex flex-wrap gap-3 text-sm text-slate-600">
                      <span className="rounded-full bg-white px-3 py-1 shadow-sm">
                        Total: {students.length}
                      </span>
                      <span className="rounded-full bg-emerald-100 px-3 py-1 text-emerald-700">
                        Present: {attendance.filter((item) => item.status === "present").length}
                      </span>
                      <span className="rounded-full bg-rose-100 px-3 py-1 text-rose-700">
                        Absent: {attendance.filter((item) => item.status === "absent").length}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white">
                  <table className="min-w-full text-left text-sm">
                    <thead className="bg-slate-50 text-slate-700">
                      <tr>
                        <th className="border px-4 py-3 text-left">Student</th>
                        <th className="border px-4 py-3 text-left">Student ID</th>
                        <th className="border px-4 py-3 text-left">Roll No.</th>
                        <th className="border px-4 py-3 text-center">Present</th>
                        <th className="border px-4 py-3 text-center">Absent</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {students.map((student, index) => {
                        const status = attendance[index]?.status || "present";
                        return (
                          <tr key={student._id} className="hover:bg-slate-50">
                            <td className="border px-4 py-3">
                              <span className="font-semibold text-slate-800">{student.name}</span>
                            </td>
                            <td className="border px-4 py-3 font-mono text-xs font-semibold text-indigo-700">
                              {student.studentUniqueId || "Pending"}
                            </td>
                            <td className="border px-4 py-3 text-slate-600">
                              {student.rollNo || "Pending"}
                            </td>
                            <td className="border px-4 py-3 text-center">
                              <label className={`inline-flex cursor-pointer items-center justify-center rounded-full px-3 py-2 transition ${status === "present" ? "bg-emerald-100 text-emerald-700" : "bg-slate-100 text-slate-600"}`}>
                                <input
                                  type="radio"
                                  name={student._id}
                                  checked={status === "present"}
                                  onChange={() => {
                                    const updated = [...attendance];
                                    updated[index].status = "present";
                                    setAttendance(updated);
                                  }}
                                  className="sr-only"
                                />
                                Present
                              </label>
                            </td>
                            <td className="border px-4 py-3 text-center">
                              <label className={`inline-flex cursor-pointer items-center justify-center rounded-full px-3 py-2 transition ${status === "absent" ? "bg-rose-100 text-rose-700" : "bg-slate-100 text-slate-600"}`}>
                                <input
                                  type="radio"
                                  name={student._id}
                                  checked={status === "absent"}
                                  onChange={() => {
                                    const updated = [...attendance];
                                    updated[index].status = "absent";
                                    setAttendance(updated);
                                  }}
                                  className="sr-only"
                                />
                                Absent
                              </label>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            <div className="mt-6 text-right">
              <button
                onClick={handleMarkAttendance}
                disabled={isSaving || !classId || !subjectId || students.length === 0}
                className={`inline-flex items-center justify-center rounded-xl px-6 py-3 text-sm font-semibold text-white transition ${
                  isSaving || !classId || !subjectId || students.length === 0
                    ? "bg-slate-300 cursor-not-allowed"
                    : "bg-slate-900 hover:bg-slate-800"
                }`}
              >
                {isSaving ? "Saving..." : "Save Attendance"}
              </button>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
};

export default TeacherAttendance;
