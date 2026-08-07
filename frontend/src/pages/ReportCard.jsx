import {useState, useEffect} from "react";
import { useNotification } from "../components/layout/NotificationProvider";
import axios from "axios";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";
import ModulePageHeader from "../components/layout/ModulePageHeader";
import { ClipboardList } from "lucide-react";

const ReportCard = () => {
  const [students, setStudents] = useState([]);
  const { showToast, confirmAction } = useNotification();
  const [studentId, setStudentId] = useState("");
  const [report, setReport] = useState(null);
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState("");

  const fetchStudents = async (classId) => {
    try {
      const token = localStorage.getItem("token");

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

  const fetchClasses = async () => {
    try {
      const token = localStorage.getItem("token");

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
      const token = localStorage.getItem("token");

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

          <section className="rounded-2xl border border-slate-200 bg-white p-5 md:p-6 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)]">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Class */}

              <select
                value={selectedClass}
                onChange={(e) => {
                  setSelectedClass(e.target.value);
                  setStudentId("");
                  fetchStudents(e.target.value);
                }}
                className="rounded-xl border-slate-200 bg-slate-50 focus:ring-slate-200 border p-3"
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
                className="rounded-xl border-slate-200 bg-slate-50 focus:ring-slate-200 border p-3"
              >
                <option value="">Select Student</option>

                {students.map((student) => (
                  <option key={student._id} value={student._id}>
                    {student.name}
                  </option>
                ))}
              </select>

              <button
                onClick={handleGetReportCard}
                className="bg-slate-900 hover:bg-slate-800 text-white rounded-xl px-6 py-3"
              >
                Get Report Card
              </button>
            </div>

            {/* Report Card */}
            {report && (
              <div className="rounded-2xl border border-slate-200 bg-white p-5 md:p-6 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)] overflow-hidden mt-6">
                <div className="p-6 border-b">
                  <h2 className="text-2xl font-semibold text-slate-900 text-center mb-8">
                    Student Report Card
                  </h2>

                  <div className="flex justify-between items-start mb-6">
                    {/* Left Side */}

                    <div>
                      <p className="mb-2">
                        <span className="font-semibold">Student :</span>{" "}
                        {report.studentName}
                      </p>

                      <p>
                        <span className="font-semibold">Class :</span>{" "}
                        {report.className} - {report.section}
                      </p>
                    </div>

                    {/* Right Side */}

                    <div className="text-right">
                      <p className="mb-2">
                        <span className="font-semibold">Rank :</span>{" "}
                        {report.rank}
                      </p>

                      <p>
                        <span className="font-semibold">Grade :</span>{" "}
                        <span className="text-emerald-600 font-bold text-lg">
                          {report.grade}
                        </span>
                      </p>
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

                  <div className="border-t p-6">
                    <h2 className="text-2xl font-semibold mb-6">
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
