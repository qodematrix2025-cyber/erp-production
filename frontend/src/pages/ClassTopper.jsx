import { useState, useEffect } from "react";
import axios from "axios";
import { GraduationCap, Trophy } from "lucide-react";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";
import ModulePageHeader from "../components/layout/ModulePageHeader";

const ClassTopper = () => {
  const [classes, setClasses] = useState([]);
  const [classId, setClassId] = useState("");
  const [topperList, setTopperList] = useState([]);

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

  useEffect(() => {
    fetchClasses();
  }, []);

  const handleGetTopper = async () => {
    try {
      const token = sessionStorage.getItem("token");

      const res = await axios.get(
        `/api/marks/topper/${classId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      setTopperList(res.data.topperList);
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
            eyebrow="Academics"
            title="Class Ranking"
            subtitle="Display class toppers and ranking details with the ERP admin design."
            icon={Trophy}
            badgeLabel="Performance"
          />

          <section className="grid gap-6 xl:grid-cols-[minmax(0,420px)_minmax(0,1fr)]">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)] md:p-6">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white">
                  <GraduationCap size={18} />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-slate-900">
                    Select Class
                  </h2>
                  <p className="text-sm text-slate-500">
                    Choose a class to load the topper list.
                  </p>
                </div>
              </div>

              <div className="mt-6 space-y-4">
                <select
                  value={classId}
                  onChange={(e) => setClassId(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-700 outline-none transition duration-200 focus:border-slate-300 focus:bg-white focus:ring-4 focus:ring-slate-200"
                >
                  <option value="">Select Class</option>
                  {classes.map((item) => (
                    <option key={item._id} value={item._id}>
                      {item.className} - {item.section}
                    </option>
                  ))}
                </select>

                <button
                  onClick={handleGetTopper}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-[0_12px_24px_-14px_rgba(15,23,42,0.8)] transition duration-200 hover:-translate-y-0.5 hover:bg-slate-800"
                >
                  Get Topper
                </button>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)] md:p-6">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white">
                  <Trophy size={18} />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-slate-900">
                    Top Performers
                  </h2>
                  <p className="text-sm text-slate-500">
                    Once loaded, the topper list appears here for review.
                  </p>
                </div>
              </div>

              <div className="mt-6 rounded-2xl border border-slate-200 bg-slate-50 p-4">
                <p className="text-sm text-slate-500">
                  Total students in class
                </p>
                <p className="mt-2 text-3xl font-semibold text-slate-900">
                  {topperList.length}
                </p>
              </div>
            </div>
          </section>

          <section className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)]">
            <div className="border-b border-slate-200 px-4 py-4 md:px-5">
              <h2 className="text-lg font-semibold text-slate-900">
                Ranking List
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                View rank, marks and percentage for the selected class.
              </p>
            </div>

            {topperList.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="min-w-full text-left text-sm">
                  <thead className="bg-slate-50 text-slate-600">
                    <tr>
                      <th className="px-4 py-3 font-semibold">Rank</th>
                      <th className="px-4 py-3 font-semibold">Student</th>
                      <th className="px-4 py-3 font-semibold">Total Marks</th>
                      <th className="px-4 py-3 font-semibold">Subjects</th>
                      <th className="px-4 py-3 font-semibold">Percentage</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 bg-white">
                    {topperList.map((student) => (
                      <tr
                        key={student.rank}
                        className="transition duration-200 hover:bg-slate-50/80"
                      >
                        <td className="px-4 py-3 text-slate-700 font-semibold text-center">
                          {student.rank === 1
                            ? "🥇"
                            : student.rank === 2
                              ? "🥈"
                              : student.rank === 3
                                ? "🥉"
                                : student.rank}
                        </td>
                        <td className="px-4 py-3 text-slate-700 text-center">
                          {student.studentName}
                        </td>
                        <td className="px-4 py-3 text-slate-600 text-center">
                          {student.totalMarks}
                        </td>
                        <td className="px-4 py-3 text-slate-600 text-center">
                          {student.totalSubjects}
                        </td>
                        <td className="px-4 py-3 text-slate-700 text-center">
                          {student.percentage}%
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="p-10 text-center text-slate-500">
                Select a class and click <strong>Get Topper</strong> to display
                the rankings.
              </div>
            )}
          </section>
        </main>
      </div>
    </div>
  );
};

export default ClassTopper;
