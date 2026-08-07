import { useEffect, useState } from "react";
import axios from "axios";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";
import ModulePageHeader from "../components/layout/ModulePageHeader";
import { Users } from "lucide-react";

const TeacherSubjects = () => {
  const [subjects, setSubjects] = useState([]);

  useEffect(() => {
    fetchSubjects();
  }, []);

  const fetchSubjects = async () => {
    try {
      const token = localStorage.getItem("token");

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

  return (
    <div className="flex min-h-screen bg-slate-100">
      <Sidebar />

      <div className="flex-1">
        <Navbar />

        <main className="bg-[linear-gradient(180deg,#f8fafc_0%,#f1f5f9_100%)] p-4 md:p-6 lg:p-8">
          <ModulePageHeader
            eyebrow="Teaching"
            title="My Subjects"
            subtitle="Subjects assigned to you"
            icon={Users}
            badgeLabel="Assigned"
          />

          <section className="rounded-2xl border border-slate-200 bg-white p-5 md:p-6 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)]">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 md:p-6 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)]">
                <p className="text-sm text-slate-500">Assigned Subjects</p>
                <h2 className="text-2xl font-semibold text-slate-900">
                  {subjects.length}
                </h2>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 md:p-6 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)] overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="p-3 text-center text-sm font-medium text-slate-900">
                      Subject Name
                    </th>
                    <th className="p-3 text-center text-sm font-medium text-slate-900">
                      Assigned Class
                    </th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-200">
                  {subjects.map((subject) => (
                    <tr key={subject._id} className="hover:bg-slate-50">
                      <td className="p-3 text-center font-semibold text-slate-900">
                        {subject.subjectName}
                      </td>

                      <td className="p-3 text-center text-slate-600">
                        {subject.classId ? (
                          `${subject.classId.className} - ${subject.classId.section}`
                        ) : (
                          <span className="text-rose-600 font-medium">
                            Not Assigned
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>

              {subjects.length === 0 && (
                <div className="p-8 text-center text-slate-500">
                  No subjects assigned yet.
                </div>
              )}
            </div>
          </section>
        </main>
      </div>
    </div>
  );
};

export default TeacherSubjects;
