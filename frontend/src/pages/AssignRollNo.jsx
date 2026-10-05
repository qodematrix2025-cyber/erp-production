import { useState, useEffect } from "react";
import axios from "axios";
import { BadgeCheck, GraduationCap, Users } from "lucide-react";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";
import ModulePageHeader from "../components/layout/ModulePageHeader";
import { useNotification } from "../components/layout/NotificationProvider";

const AssignRollNo = () => {
  const { showToast } = useNotification();
  const [classes, setClasses] = useState([]);
  const [selectedClassId, setSelectedClassId] = useState("");
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchClasses = async () => {
    try {
      const token = sessionStorage.getItem("token");
      const res = await axios.get("/api/classes/classes", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setClasses(res.data || []);
    } catch (error) {
      console.log(error);
    }
  };

  const fetchStudentsForClass = async (classId) => {
    if (!classId) {
      setStudents([]);
      return;
    }

    try {
      const token = sessionStorage.getItem("token");
      const res = await axios.get(`/api/classes/roll-numbers/${classId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const sortedStudents = (res.data || []).sort((a, b) => {
        const aRoll = Number(a.rollNo) || 0;
        const bRoll = Number(b.rollNo) || 0;
        return aRoll - bRoll || a.name.localeCompare(b.name);
      });

      setStudents(sortedStudents);
    } catch (error) {
      console.log(error);
      setStudents([]);
      showToast(error.response?.data?.message || "Unable to load students for this class.", "error");
    }
  };

  useEffect(() => {
    fetchClasses();
  }, []);

  useEffect(() => {
    fetchStudentsForClass(selectedClassId);
  }, [selectedClassId]);

  const handleRollChange = (studentId, value) => {
    setStudents((current) =>
      current.map((student) =>
        student._id === studentId ? { ...student, rollNo: value } : student,
      ),
    );
  };

  const handleAssignRollNumbers = async () => {
    if (!selectedClassId) {
      showToast("Please select a class first.", "error");
      return;
    }

    const invalidStudent = students.find((student) => {
      const rollNo = Number(student.rollNo);
      return !Number.isInteger(rollNo) || rollNo <= 0;
    });

    if (invalidStudent) {
      showToast(`Please enter valid positive roll numbers for all students in this class.`, "error");
      return;
    }

    const rollNumbers = students.map((student) => ({
      studentId: student._id,
      rollNo: Number(student.rollNo),
    }));

    try {
      setLoading(true);
      const token = sessionStorage.getItem("token");

      await axios.put(
        "/api/classes/assign-roll-numbers",
        { classId: selectedClassId, rollAssignments: rollNumbers },
        { headers: { Authorization: `Bearer ${token}` } },
      );

      showToast("Roll numbers assigned successfully.");
      fetchStudentsForClass(selectedClassId);
    } catch (error) {
      console.log(error);
      showToast(error.response?.data?.message || "Unable to assign roll numbers.", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-100">
      <Sidebar />

      <div className="flex-1">
        <Navbar />

        <main className="bg-[linear-gradient(180deg,#f8fafc_0%,#f1f5f9_100%)] p-3 sm:p-4 md:p-6 lg:p-8">
          <ModulePageHeader
            eyebrow="Academics"
            title="Assign Roll Numbers"
            subtitle="Set roll numbers class-wise for all students in one place."
            icon={BadgeCheck}
            badgeLabel="Roll Management"
          />

          <section className="grid gap-6 xl:grid-cols-[minmax(260px,330px)_minmax(0,1fr)]">
            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)] sm:p-5 md:p-6">
              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white">
                  <GraduationCap size={18} />
                </div>

                <div>
                  <h2 className="text-lg font-semibold text-slate-900">Select Class</h2>
                  <p className="mt-1 text-sm text-slate-500">Choose the class whose roll numbers you want to assign.</p>
                </div>
              </div>

              <label className="mb-2 block text-sm font-medium text-slate-700">Class</label>
              <select
                value={selectedClassId}
                onChange={(e) => setSelectedClassId(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-700 outline-none transition duration-200 focus:border-slate-300 focus:bg-white focus:ring-4 focus:ring-slate-200"
              >
                <option value="">Select class</option>
                {classes.map((cls) => (
                  <option key={cls._id} value={cls._id}>
                    {cls.className} - {cls.section}
                  </option>
                ))}
              </select>

              {students.length > 0 && (
                <button
                  type="button"
                  onClick={handleAssignRollNumbers}
                  disabled={loading}
                  className="mt-5 inline-flex w-full items-center justify-center rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-[0_12px_24px_-14px_rgba(15,23,42,0.8)] transition duration-200 hover:-translate-y-0.5 hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-400"
                >
                  {loading ? "Saving..." : "Save Roll Numbers"}
                </button>
              )}
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)] sm:p-5 md:p-6">
              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white">
                  <Users size={18} />
                </div>

                <div>
                  <h2 className="text-lg font-semibold text-slate-900">Student List</h2>
                  <p className="mt-1 text-sm text-slate-500">Enter roll number for each student in the selected class.</p>
                </div>
              </div>

              {!selectedClassId ? (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-4 py-12 text-center">
                  <p className="text-base font-semibold text-slate-700">No class selected</p>
                  <p className="mt-1 text-sm text-slate-500">Choose a class to populate the student list.</p>
                </div>
              ) : students.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-4 py-12 text-center">
                  <p className="text-base font-semibold text-slate-700">No students in this class</p>
                  <p className="mt-1 text-sm text-slate-500">Add students to the class before assigning roll numbers.</p>
                </div>
              ) : (
                <div className="overflow-hidden rounded-2xl border border-slate-200">
                  <table className="min-w-full text-left text-sm">
                    <thead className="bg-slate-100 text-slate-600">
                      <tr>
                        <th className="px-4 py-3 font-semibold">Student</th>
                        <th className="px-4 py-3 font-semibold">Student ID</th>
                        <th className="px-4 py-3 font-semibold">Roll No.</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 bg-white">
                      {students.map((student) => (
                        <tr key={student._id} className="hover:bg-slate-50">
                          <td className="px-4 py-3 font-medium text-slate-800">{student.name}</td>
                          <td className="px-4 py-3 font-mono text-xs font-semibold text-indigo-700">
                            {student.studentUniqueId || "Pending"}
                          </td>
                          <td className="px-4 py-3">
                            <input
                              type="number"
                              min="1"
                              step="1"
                              value={student.rollNo ?? ""}
                              onChange={(e) => handleRollChange(student._id, e.target.value)}
                              placeholder="Enter roll no"
                              className="w-28 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm text-slate-700 outline-none transition duration-200 focus:border-slate-300 focus:bg-white focus:ring-4 focus:ring-slate-200"
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </section>
        </main>
      </div>
    </div>
  );
};

export default AssignRollNo;
