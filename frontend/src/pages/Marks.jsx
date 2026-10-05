import { useState, useEffect } from "react";
import axios from "axios";
import { GraduationCap, Search, ScrollText } from "lucide-react";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";
import ModulePageHeader from "../components/layout/ModulePageHeader";
import { formatStudentLabel } from "../utils/studentDisplay";

const Marks = () => {
  const [marksRecords, setMarksRecords] = useState([]);
  const [classes, setClasses] = useState([]);
  const [students, setStudents] = useState([]);

  const [selectedClass, setSelectedClass] = useState("");
  const [selectedStudent, setSelectedStudent] = useState("");
  const [examType, setExamType] = useState("");

  async function fetchMarks() {
    try {
      const token = sessionStorage.getItem("token");

      const params = {};

      if (selectedClass) params.classId = selectedClass;
      if (selectedStudent) params.studentId = selectedStudent;
      if (examType) params.examType = examType;

      const res = await axios.get("/api/marks/all", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        params,
      });

      setMarksRecords(res.data);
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

  useEffect(() => {
    fetchClasses();
    fetchMarks();
  }, []);

  return (
    <div className="flex min-h-screen bg-slate-100">
      <Sidebar />

      <div className="flex-1">
        <Navbar />

        <main className="bg-[linear-gradient(180deg,#f8fafc_0%,#f1f5f9_100%)] p-4 md:p-6 lg:p-8">
          <ModulePageHeader
            eyebrow="Academics"
            title="All Marks"
            subtitle="Browse marks records using the shared report filter layout."
            icon={ScrollText}
            badgeLabel="Marks view"
          />

          <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)] md:p-6">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white">
                <GraduationCap size={18} />
              </div>

              <div>
                <h2 className="text-lg font-semibold text-slate-900">
                  Search Marks Records
                </h2>
                <p className="text-sm text-slate-500">
                  Filter by class, student, or exam type to review every mark
                  entry.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
              <select
                value={selectedClass}
                onChange={(e) => {
                  const classId = e.target.value;

                  setSelectedClass(classId);
                  setSelectedStudent("");

                  if (classId) {
                    fetchStudents(classId);
                  } else {
                    setStudents([]);
                  }
                }}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-700 outline-none transition duration-200 focus:border-slate-300 focus:bg-white focus:ring-4 focus:ring-slate-200"
              >
                <option value="">All Classes</option>

                {classes.map((cls) => (
                  <option key={cls._id} value={cls._id}>
                    {cls.className} - {cls.section}
                  </option>
                ))}
              </select>

              <select
                value={selectedStudent}
                onChange={(e) => setSelectedStudent(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-700 outline-none transition duration-200 focus:border-slate-300 focus:bg-white focus:ring-4 focus:ring-slate-200"
              >
                <option value="">All Students</option>

                {students.map((student) => (
                  <option key={student._id} value={student._id}>
                    {formatStudentLabel(student)}
                  </option>
                ))}
              </select>

              <select
                value={examType}
                onChange={(e) => setExamType(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-700 outline-none transition duration-200 focus:border-slate-300 focus:bg-white focus:ring-4 focus:ring-slate-200"
              >
                <option value="">All Exams</option>
                <option value="unit-test">Unit Test</option>
                <option value="midterm">Midterm</option>
                <option value="final">Final</option>
              </select>

              <button
                onClick={fetchMarks}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-[0_12px_24px_-14px_rgba(15,23,42,0.8)] transition duration-200 hover:-translate-y-0.5 hover:bg-slate-800"
              >
                <Search size={16} />
                Search
              </button>
            </div>
          </section>

          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)]">
            <div className="border-b border-slate-200 px-4 py-4 md:px-5">
              <h2 className="text-lg font-semibold text-slate-900">
                Marks Records
              </h2>
              <p className="text-sm text-slate-500">
                Total Records: {marksRecords.length}
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    <th className="px-4 py-3 font-semibold">#</th>
                    <th className="px-4 py-3 font-semibold">Student</th>
                    <th className="px-4 py-3 font-semibold">Subject</th>
                    <th className="px-4 py-3 font-semibold">Teacher</th>
                    <th className="px-4 py-3 font-semibold">Class</th>
                    <th className="px-4 py-3 font-semibold">Exam</th>
                    <th className="px-4 py-3 font-semibold">Marks</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-200 bg-white">
                  {marksRecords.length > 0 ? (
                    marksRecords.map((item, index) => (
                      <tr
                        key={item._id}
                        className="transition duration-200 hover:bg-slate-50/80"
                      >
                        <td className="px-4 py-3 font-medium text-slate-800">
                          {index + 1}
                        </td>

                        <td className="px-4 py-3 text-slate-700">
                          {item.studentId?.name}
                        </td>

                        <td className="px-4 py-3 text-slate-700">
                          {item.subjectId?.subjectName}
                        </td>

                        <td className="px-4 py-3 text-slate-700">
                          {item.teacherId?.name}
                        </td>

                        <td className="px-4 py-3 text-slate-600">
                          {item.classId?.className} - {item.classId?.section}
                        </td>

                        <td className="px-4 py-3 capitalize text-slate-600">
                          {item.examType}
                        </td>

                        <td className="px-4 py-3 font-semibold text-slate-800">
                          {item.marksObtained} / {item.maxMarks}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan="8"
                        className="px-4 py-10 text-center text-slate-500"
                      >
                        No marks records found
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

export default Marks;
