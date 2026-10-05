import {useState, useEffect} from "react";
import { ClipboardList } from "lucide-react";
import { useNotification } from "../components/layout/NotificationProvider";
import axios from "axios";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";
import ModulePageHeader from "../components/layout/ModulePageHeader";
import { formatStudentLabel } from "../utils/studentDisplay";

const TeacherMarks = () => {
  const [students, setStudents] = useState([]);
  const { showToast, confirmAction } = useNotification();
  const [subjects, setSubjects] = useState([]);
  const [marksRecords, setMarksRecords] = useState([]);
  const [studentId, setStudentId] = useState("");
  const [subjectId, setSubjectId] = useState("");
  const [classId, setClassId] = useState("");
  const [marksObtained, setMarksObtained] = useState("");
  const [maxMarks, setMaxMarks] = useState("");
  const [examType, setExamType] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [filterSubject, setFilterSubject] = useState("");
  const [filterExam, setFilterExam] = useState("");
  const [searchStudent, setSearchStudent] = useState("");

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

  async function fetchSubjects() {
    try {
      const token = sessionStorage.getItem("token");
      const res = await axios.get(
        "/api/subjects/teacher-subjects",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      setSubjects(res.data.subjects);
    } catch (error) {
      console.log(error);
    }
  };

  async function fetchMarks() {
    try {
      const token = sessionStorage.getItem("token");
      const res = await axios.get(
        "/api/marks/teacher-marks",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      setMarksRecords(res.data);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchSubjects();
    fetchMarks();
  }, []);

  const handleAddMarks = async () => {
    try {
      const token = sessionStorage.getItem("token");
      await axios.post(
        "/api/marks/add",
        {
          studentId,
          subjectId,
          classId,
          marksObtained,
          maxMarks,
          examType,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      showToast("Marks Added Successfully");
      setStudentId("");
      setSubjectId("");
      setClassId("");
      setExamType("");
      setMarksObtained("");
      setMaxMarks("");
      fetchMarks();
    } catch (error) {
      console.log("FULL ERROR:", error.response);
      console.log("ERROR DATA:", error.response?.data);
      showToast(error.response?.data?.message || "Something went wrong", "error");
    }
  };

  const handleUpdateMarks = async () => {
    try {
      const token = sessionStorage.getItem("token");
      await axios.put(
        `/api/marks/update/${editingId}`,
        {
          marksObtained,
          maxMarks,
          examType,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      showToast("Marks Updated Successfully");
      setEditingId(null);
      setStudentId("");
      setSubjectId("");
      setClassId("");
      setExamType("");
      setMarksObtained("");
      setMaxMarks("");
      fetchMarks();
    } catch (error) {
      console.log(error);
    }
  };

  const handleEdit = (item) => {
    setEditingId(item._id);
    setStudentId(item.studentId?._id);
    setSubjectId(item.subjectId?._id);
    setClassId(item.classId?._id);
    setExamType(item.examType);
    setMarksObtained(item.marksObtained || item.marks);
    setMaxMarks(item.maxMarks || 100);
  };

  const handleDelete = async (marksId) => {
    try {
      const token = sessionStorage.getItem("token");
      await axios.delete(`/api/marks/delete/${marksId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      showToast("Marks Deleted Successfully");
      fetchMarks();
    } catch (error) {
      console.log(error);
      showToast(error.response?.data?.message, "error");
    }
  };

  const filteredMarks = marksRecords.filter((item) => {
    const subjectMatch =
      filterSubject === "" || item.subjectId?._id === filterSubject;
    const examMatch = filterExam === "" || item.examType === filterExam;
    const studentMatch =
      searchStudent === "" ||
      item.studentId?.name?.toLowerCase().includes(searchStudent.toLowerCase());
    return subjectMatch && examMatch && studentMatch;
  });

  return (
    <div className="flex min-h-screen bg-slate-100">
      <Sidebar />

      <div className="flex-1">
        <Navbar />

        <main className="bg-[linear-gradient(180deg,#f8fafc_0%,#f1f5f9_100%)] p-4 md:p-6 lg:p-8">
          <ModulePageHeader
            eyebrow="Teacher Marks"
            title="Marks Management"
            subtitle="Record student scores and manage exam results efficiently."
            icon={ClipboardList}
            badgeLabel="Marks"
            badgeIcon={ClipboardList}
          />

          <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,520px)]">
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.35)]">
              <h2 className="text-xl font-semibold text-slate-900 mb-4">
                Record or Update Marks
              </h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Subject
                  </label>
                  <select
                    value={subjectId}
                    onChange={(e) => {
                      const selectedId = e.target.value;
                      setSubjectId(selectedId);
                      const selectedSubject = subjects.find(
                        (subject) => subject._id === selectedId,
                      );
                      if (selectedSubject) {
                        setClassId(selectedSubject.classId._id);
                        setStudentId("");
                        fetchStudents(selectedSubject.classId._id);
                      }
                    }}
                    className="w-full rounded-xl border-slate-200 bg-slate-50 focus:ring-slate-200 border p-3 text-sm text-slate-900"
                  >
                    <option value="">Select Subject</option>
                    {subjects.map((subject) => (
                      <option key={subject._id} value={subject._id}>
                        {subject.subjectName}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Student
                  </label>
                  <select
                    value={studentId}
                    onChange={(e) => setStudentId(e.target.value)}
                    className="w-full rounded-xl border-slate-200 bg-slate-50 focus:ring-slate-200 border p-3 text-sm text-slate-900"
                    disabled={!subjectId}
                  >
                    <option value="">
                      {subjectId ? "Select Student" : "Select Subject First"}
                    </option>
                    {students.map((student) => (
                      <option key={student._id} value={student._id}>
                        {formatStudentLabel(student)}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Exam Type
                  </label>
                  <select
                    value={examType}
                    onChange={(e) => setExamType(e.target.value)}
                    className="w-full rounded-xl border-slate-200 bg-slate-50 focus:ring-slate-200 border p-3 text-sm text-slate-900"
                  >
                    <option value="">Select Exam Type</option>
                    <option value="unit-test">Unit Test</option>
                    <option value="midterm">Mid Term</option>
                    <option value="final">Final Exam</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Marks Obtained
                  </label>
                  <input
                    type="number"
                    value={marksObtained}
                    onChange={(e) => setMarksObtained(e.target.value)}
                    placeholder="Enter Marks Obtained"
                    className="w-full rounded-xl border-slate-200 bg-slate-50 focus:ring-slate-200 border p-3 text-sm text-slate-900"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Maximum Marks
                  </label>
                  <input
                    type="number"
                    value={maxMarks}
                    onChange={(e) => setMaxMarks(e.target.value)}
                    placeholder="Enter Maximum Marks"
                    className="w-full rounded-xl border-slate-200 bg-slate-50 focus:ring-slate-200 border p-3 text-sm text-slate-900"
                  />
                </div>
                <div className="sm:col-span-2">
                  <button
                    onClick={editingId ? handleUpdateMarks : handleAddMarks}
                    className="inline-flex items-center justify-center rounded-xl bg-slate-900 px-5 py-2 text-sm font-semibold text-white transition hover:bg-slate-800"
                  >
                    {editingId ? "Update Marks" : "Add Marks"}
                  </button>
                </div>
              </div>
            </section>

            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.35)]">
              <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div>
                  <h2 className="text-xl font-semibold text-slate-900">
                    Marks Records
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Filter and manage recorded results.
                  </p>
                </div>
                <div className="grid gap-2 sm:grid-cols-3">
                  <select
                    value={filterSubject}
                    onChange={(e) => setFilterSubject(e.target.value)}
                    className="rounded-xl border-slate-200 bg-slate-50 focus:ring-slate-200 border p-3 text-sm text-slate-900"
                  >
                    <option value="">All Subjects</option>
                    {subjects.map((subject) => (
                      <option key={subject._id} value={subject._id}>
                        {subject.subjectName}
                      </option>
                    ))}
                  </select>
                  <select
                    value={filterExam}
                    onChange={(e) => setFilterExam(e.target.value)}
                    className="rounded-xl border-slate-200 bg-slate-50 focus:ring-slate-200 border p-3 text-sm text-slate-900"
                  >
                    <option value="">All Exams</option>
                    <option value="unit-test">Unit Test</option>
                    <option value="midterm">Mid Term</option>
                    <option value="final">Final Exam</option>
                  </select>
                  <input
                    type="text"
                    placeholder="Search Student..."
                    value={searchStudent}
                    onChange={(e) => setSearchStudent(e.target.value)}
                    className="rounded-xl border-slate-200 bg-slate-50 focus:ring-slate-200 border p-3 text-sm text-slate-900"
                  />
                </div>
              </div>

              <div className="overflow-x-auto rounded-2xl border border-slate-200">
                <table className="min-w-full text-left text-sm">
                  <thead className="bg-slate-50 text-slate-700">
                    <tr>
                      <th className="p-3 text-center">Student</th>
                      <th className="p-3 text-center">Subject</th>
                      <th className="p-3 text-center">Class</th>
                      <th className="p-3 text-center">Exam</th>
                      <th className="p-3 text-center">Marks</th>
                      <th className="p-3 text-center">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredMarks.map((item) => (
                      <tr key={item._id} className="hover:bg-slate-50">
                        <td className="p-3 text-center font-semibold">
                          {item.studentId?.name}
                        </td>
                        <td className="p-3 text-center text-slate-900 font-medium">
                          {item.subjectId?.subjectName}
                        </td>
                        <td className="p-3 text-center">
                          {item.classId?.className} - {item.classId?.section}
                        </td>
                        <td className="p-3 text-center capitalize">
                          {item.examType === "unit-test"
                            ? "Unit Test"
                            : item.examType === "midterm"
                              ? "Mid Term"
                              : "Final Exam"}
                        </td>
                        <td className="p-3 text-center font-semibold">
                          {item.marksObtained} / {item.maxMarks}
                        </td>
                        <td className="p-3 text-center">
                          <div className="flex flex-wrap justify-center gap-2">
                            <button
                              onClick={() => handleEdit(item)}
                              className="rounded-xl bg-amber-500 px-4 py-2 text-xs font-semibold text-white hover:bg-amber-600"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => handleDelete(item._id)}
                              className="rounded-xl bg-rose-500 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-600"
                            >
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {marksRecords.length === 0 && (
                <div className="p-8 text-center text-slate-500">
                  No marks records available.
                </div>
              )}
            </section>
          </div>
        </main>
      </div>
    </div>
  );
};

export default TeacherMarks;
