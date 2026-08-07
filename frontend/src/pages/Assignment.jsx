import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { BookOpen, Eye, GraduationCap } from "lucide-react";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";
import ModulePageHeader from "../components/layout/ModulePageHeader";

const Assignment = () => {
  const navigate = useNavigate();

  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState("");
  const [assignments, setAssignments] = useState([]);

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

  const fetchAssignments = async (classId) => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.get(
        `/api/assignments/class/${classId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      setAssignments(res.data.assignments);
    } catch (error) {
      console.log(error);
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
            eyebrow="Academics"
            title="School Assignments"
            subtitle="Review classroom assignments and submissions."
            icon={BookOpen}
            badgeLabel="Academic module"
          />

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)] md:p-6">
            <div className="mb-6">
              <label className="mb-2 block text-sm font-medium text-slate-700">
                Select Class
              </label>

              <div className="relative">
                <GraduationCap
                  size={16}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                />
                <select
                  value={selectedClass}
                  onChange={(e) => {
                    setSelectedClass(e.target.value);
                    fetchAssignments(e.target.value);
                  }}
                  className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-sm text-slate-700 outline-none transition duration-200 focus:border-slate-300 focus:bg-white focus:ring-4 focus:ring-slate-200"
                >
                  <option value="">Select Class</option>

                  {classes.map((cls) => (
                    <option key={cls._id} value={cls._id}>
                      {cls.className} - {cls.section}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {selectedClass === "" ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-4 py-12 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-slate-500 shadow-sm">
                  <BookOpen size={18} />
                </div>
                <p className="mt-4 text-base font-semibold text-slate-700">
                  Please select a class to view assignments.
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  Choose a class from the dropdown to load the assignment list.
                </p>
              </div>
            ) : (
              <div className="overflow-hidden rounded-2xl border border-slate-200">
                <div className="overflow-x-auto">
                  <table className="min-w-full text-left text-sm">
                    <thead className="bg-slate-50 text-slate-600">
                      <tr>
                        <th className="px-4 py-3 font-semibold">Title</th>
                        <th className="px-4 py-3 font-semibold">Subject</th>
                        <th className="px-4 py-3 font-semibold">Teacher</th>
                        <th className="px-4 py-3 font-semibold">Due Date</th>
                        <th className="px-4 py-3 font-semibold">Action</th>
                      </tr>
                    </thead>

                    <tbody className="divide-y divide-slate-200 bg-white">
                      {assignments.length === 0 ? (
                        <tr>
                          <td
                            colSpan="5"
                            className="px-4 py-10 text-center text-sm text-slate-500"
                          >
                            No assignments found.
                          </td>
                        </tr>
                      ) : (
                        assignments.map((assignment) => (
                          <tr
                            key={assignment._id}
                            className="transition duration-200 hover:bg-slate-50/80"
                          >
                            <td className="px-4 py-3 font-medium text-slate-800">
                              {assignment.title}
                            </td>

                            <td className="px-4 py-3 text-slate-600">
                              {assignment.subjectId?.subjectName}
                            </td>

                            <td className="px-4 py-3 text-slate-600">
                              {assignment.teacherId?.name}
                            </td>

                            <td className="px-4 py-3 text-slate-600">
                              {new Date(assignment.dueDate).toLocaleDateString(
                                "en-GB",
                                {
                                  day: "2-digit",
                                  month: "short",
                                  year: "numeric",
                                },
                              )}
                            </td>

                            <td className="px-4 py-3">
                              <button
                                onClick={() =>
                                  navigate(
                                    `/assignment-submissions/${assignment._id}`,
                                  )
                                }
                                className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-2 text-xs font-semibold text-white shadow-[0_12px_24px_-14px_rgba(15,23,42,0.8)] transition duration-200 hover:-translate-y-0.5 hover:bg-slate-800"
                              >
                                <Eye size={14} />
                                View Submissions
                              </button>
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </section>
        </main>
      </div>
    </div>
  );
};

export default Assignment;
