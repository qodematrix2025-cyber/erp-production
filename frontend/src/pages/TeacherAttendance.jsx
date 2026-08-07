import {useState, useEffect} from "react";
import { CalendarDays } from "lucide-react";
import { useNotification } from "../components/layout/NotificationProvider";
import axios from "axios";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";
import ModulePageHeader from "../components/layout/ModulePageHeader";

const TeacherAttendance = () => {
  const [subjectId, setSubjectId] = useState("");
  const { showToast, confirmAction } = useNotification();
  const [classId, setClassId] = useState("");
  const [attendance, setAttendance] = useState([]);
  const [filteredSubjects, setFilteredSubjects] = useState([]);
  const [students, setStudents] = useState([]);
  const [subjects, setSubjects] = useState([]);

  const classes = [
    ...new Map(
      subjects.map((subject) => [subject.classId._id, subject.classId]),
    ).values(),
  ];

  const fetchSubjects = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get(
        "/api/subjects/teacher-subjects",
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );
      setSubjects(res.data.subjects);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchSubjects();
  }, []);

  const fetchStudentsByClass = async (classId) => {
    try {
      const token = localStorage.getItem("token");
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
      console.log(error);
    }
  };

  const handleMarkAttendance = async () => {
    try {
      const token = localStorage.getItem("token");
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

            {students.length > 0 && (
              <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                  <p className="text-sm text-slate-600">
                    Total students in selected class
                  </p>
                  <p className="text-lg font-semibold text-slate-900">
                    {students.length}
                  </p>
                </div>
              </div>
            )}

            {students.length > 0 && (
              <div className="mt-6 overflow-x-auto rounded-2xl border border-slate-200 bg-white">
                <table className="min-w-full text-left text-sm">
                  <thead className="bg-slate-50 text-slate-700">
                    <tr>
                      <th className="border px-4 py-3 text-left">Student</th>
                      <th className="border px-4 py-3 text-center">Present</th>
                      <th className="border px-4 py-3 text-center">Absent</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {students.map((student, index) => (
                      <tr key={student._id} className="hover:bg-slate-50">
                        <td className="border px-4 py-3">{student.name}</td>
                        <td className="border px-4 py-3 text-center">
                          <input
                            type="radio"
                            name={student._id}
                            checked={attendance[index]?.status === "present"}
                            onChange={() => {
                              const updated = [...attendance];
                              updated[index].status = "present";
                              setAttendance(updated);
                            }}
                          />
                        </td>
                        <td className="border px-4 py-3 text-center">
                          <input
                            type="radio"
                            name={student._id}
                            checked={attendance[index]?.status === "absent"}
                            onChange={() => {
                              const updated = [...attendance];
                              updated[index].status = "absent";
                              setAttendance(updated);
                            }}
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            <div className="mt-6 text-right">
              <button
                onClick={handleMarkAttendance}
                disabled={!classId || !subjectId || students.length === 0}
                className={`inline-flex items-center justify-center rounded-xl px-6 py-3 text-sm font-semibold text-white transition ${
                  !classId || !subjectId || students.length === 0
                    ? "bg-slate-300 cursor-not-allowed"
                    : "bg-slate-900 hover:bg-slate-800"
                }`}
              >
                Save Attendance
              </button>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
};

export default TeacherAttendance;
