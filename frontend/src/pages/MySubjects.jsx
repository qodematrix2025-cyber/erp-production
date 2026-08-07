import { useEffect, useState } from "react";
import axios from "axios";
import { BookOpen, GraduationCap, UserRound } from "lucide-react";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";
import ModulePageHeader from "../components/layout/ModulePageHeader";

const MySubjects = () => {
  const [subjects, setSubjects] = useState([]);

  const fetchSubjects = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.get(
        "/api/subjects/my-subjects",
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

  useEffect(() => {
    fetchSubjects();
  }, []);

  return (
    <div className="flex min-h-screen bg-slate-100">
      <Sidebar />

      <div className="flex-1">
        <Navbar />

        <main className="bg-[linear-gradient(180deg,#f8fafc_0%,#f1f5f9_100%)] p-4 md:p-6 lg:p-8">
          <ModulePageHeader
            eyebrow="Academics"
            title="My Subjects"
            subtitle="View all assigned subjects, teacher details, and class allocations."
            icon={BookOpen}
            badgeLabel="Subject roster"
          />

          <section className="mb-6 grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)]">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">
                    Active Subjects
                  </p>
                  <h3 className="mt-2 text-2xl font-bold text-slate-900">
                    {subjects.length}
                  </h3>
                </div>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
                  <BookOpen size={18} />
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)]">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">
                    Classes Covered
                  </p>
                  <h3 className="mt-2 text-2xl font-bold text-sky-600">
                    {
                      new Set(subjects.map((subject) => subject.classId?._id))
                        .size
                    }
                  </h3>
                </div>
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
                  <GraduationCap size={18} />
                </div>
              </div>
            </div>
          </section>

          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)]">
            <div className="flex items-center gap-3 border-b border-slate-200 px-4 py-4 md:px-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white">
                <BookOpen size={18} />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-slate-900">
                  Assigned Subjects
                </h2>
                <p className="text-sm text-slate-500">
                  Teacher and class allocations for the current timetable.
                </p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Subject</th>
                    <th className="px-4 py-3 font-semibold">Teacher</th>
                    <th className="px-4 py-3 font-semibold">Class</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-200 bg-white">
                  {subjects.length > 0 ? (
                    subjects.map((subject) => (
                      <tr
                        key={subject._id}
                        className="transition duration-200 hover:bg-slate-50/80"
                      >
                        <td className="px-4 py-3 font-semibold text-slate-800">
                          {subject.subjectName}
                        </td>

                        <td className="px-4 py-3 text-slate-700">
                          <div className="font-medium text-slate-800">
                            {subject.teacherId?.name || "Not Assigned"}
                          </div>

                          {subject.teacherId?.email && (
                            <div className="text-sm text-slate-500">
                              {subject.teacherId.email}
                            </div>
                          )}
                        </td>

                        <td className="px-4 py-3 text-slate-700">
                          {subject.classId?.className} -{" "}
                          {subject.classId?.section}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan="3"
                        className="px-4 py-10 text-center text-slate-500"
                      >
                        No Subjects Assigned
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

export default MySubjects;
