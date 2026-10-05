import { useEffect, useState } from "react";
import axios from "axios";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";
import ModulePageHeader from "../components/layout/ModulePageHeader";
import { Users } from "lucide-react";

const TeacherSubjects = () => {
  const [subjects, setSubjects] = useState([]);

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
            eyebrow="Teaching"
            title="My Subjects"
            subtitle="View the subjects and classes currently assigned to you."
            icon={Users}
            badgeLabel="Assigned"
          />

          <section className="grid gap-6 xl:grid-cols-[1.7fr_0.9fr]">
            <div className="space-y-6">
              <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/10">
                <div className="flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
                  <div>
                    <p className="text-sm uppercase tracking-[0.28em] text-slate-400">Assigned subjects</p>
                    <h2 className="mt-3 text-2xl font-semibold text-slate-900">Your teaching load</h2>
                    <p className="mt-2 text-sm leading-6 text-slate-600">
                      These are the subjects you are responsible for this term.
                    </p>
                  </div>

                  <div className="rounded-3xl bg-slate-50 px-5 py-4 text-center">
                    <p className="text-xs uppercase tracking-[0.24em] text-slate-500">Total subjects</p>
                    <p className="mt-3 text-4xl font-semibold text-slate-900">{subjects.length}</p>
                  </div>
                </div>
              </div>

              <div className="overflow-hidden rounded-[28px] border border-slate-200 bg-white shadow-xl shadow-slate-200/10">
                <div className="border-b border-slate-200 bg-slate-50 px-6 py-5">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <h3 className="text-lg font-semibold text-slate-900">Subject list</h3>
                      <p className="mt-1 text-sm text-slate-500">Quick glance at your assigned subjects and relevant classes.</p>
                    </div>
                    <span className="rounded-full bg-sky-100 px-3 py-1 text-sm font-semibold text-sky-700">
                      {subjects.length} total
                    </span>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-slate-200 text-sm">
                    <thead className="bg-white text-slate-600">
                      <tr>
                        <th className="px-6 py-4 text-left font-medium uppercase tracking-[0.16em] text-slate-500">Subject</th>
                        <th className="px-6 py-4 text-left font-medium uppercase tracking-[0.16em] text-slate-500">Class</th>
                        <th className="px-6 py-4 text-left font-medium uppercase tracking-[0.16em] text-slate-500">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 bg-slate-50">
                      {subjects.map((subject) => (
                        <tr key={subject._id} className="hover:bg-slate-100 transition-colors duration-200">
                          <td className="px-6 py-4">
                            <p className="font-semibold text-slate-900">{subject.subjectName}</p>
                          </td>
                          <td className="px-6 py-4 text-slate-600">
                            {subject.classId ? (
                              <span>{subject.classId.className} - {subject.classId.section}</span>
                            ) : (
                              <span className="text-rose-600 font-medium">Not assigned</span>
                            )}
                          </td>
                          <td className="px-6 py-4">
                            <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${subject.classId ? "bg-emerald-100 text-emerald-700" : "bg-rose-100 text-rose-700"}`}>
                              {subject.classId ? "Active" : "Unlinked"}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {subjects.length === 0 && (
                  <div className="p-8 text-center text-slate-500">
                    No subjects assigned yet. Please check back once your classes are updated.
                  </div>
                )}
              </div>
            </div>

            <aside className="space-y-6">
              <div className="rounded-[28px] border border-slate-200 bg-white p-6 shadow-xl shadow-slate-200/10">
                <p className="text-sm uppercase tracking-[0.28em] text-slate-400">Teacher notes</p>
                <h3 className="mt-3 text-xl font-semibold text-slate-900">What this means</h3>
                <p className="mt-3 text-sm leading-6 text-slate-600">
                  The assigned subjects help you stay organized and prepare your lessons for the right classes.
                </p>
                <ul className="mt-5 space-y-3 text-sm text-slate-600">
                  <li className="flex items-start gap-3">
                    <span className="mt-1 h-2.5 w-2.5 rounded-full bg-sky-500" />
                    <span>Use this list to verify your subject-class mappings.</span>
                  </li>
                  <li className="flex items-start gap-3">
                    <span className="mt-1 h-2.5 w-2.5 rounded-full bg-sky-500" />
                    <span>If a class is missing, contact the admin to update assignments.</span>
                  </li>
                </ul>
              </div>

              <div className="rounded-[28px] border border-slate-200 bg-gradient-to-br from-sky-600 to-indigo-600 p-6 text-white shadow-xl shadow-slate-500/10">
                <p className="text-sm uppercase tracking-[0.28em] text-sky-200">Need a refresher?</p>
                <h3 className="mt-3 text-xl font-semibold">Keep teaching on track</h3>
                <p className="mt-3 text-sm leading-6 text-sky-100">
                  Check attendance, marks and timetable tabs to manage your classroom activities from one place.
                </p>
              </div>
            </aside>
          </section>
        </main>
      </div>
    </div>
  );
};

export default TeacherSubjects;
