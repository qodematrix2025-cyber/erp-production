import { useEffect, useState } from "react";
import axios from "axios";
import { Award, Printer, UserRound } from "lucide-react";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";
import ModulePageHeader from "../components/layout/ModulePageHeader";

const MyReportCard = () => {
  const [report, setReport] = useState(null);

  const fetchReport = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.get(
        "/api/marks/my-report-card",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      setReport(res.data);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchReport();
  }, []);

  return (
    <div className="flex min-h-screen bg-slate-100">
      <Sidebar />

      <div className="flex-1">
        <Navbar />

        <main className="bg-[linear-gradient(180deg,#f8fafc_0%,#f1f5f9_100%)] p-4 md:p-6 lg:p-8">
          <ModulePageHeader
            eyebrow="Academics"
            title="My Report Card"
            subtitle="Review performance metrics, grade summary, and subject-wise results in one polished view."
            icon={Award}
            badgeLabel="Academic summary"
            actions={
              <button
                onClick={() => window.print()}
                className="inline-flex items-center gap-2 rounded-xl bg-slate-900 px-3.5 py-2 text-xs font-semibold text-white transition duration-200 hover:-translate-y-0.5 hover:bg-slate-800"
              >
                <Printer size={14} />
                Print Report Card
              </button>
            }
          />

          {report && (
            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)]">
              <div className="border-b border-slate-200 bg-slate-50 p-5 md:p-6">
                <div className="flex items-center gap-3">
                  <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-900 text-white">
                    <UserRound size={18} />
                  </div>
                  <div>
                    <h2 className="text-xl font-semibold text-slate-900">
                      Student Information
                    </h2>
                    <p className="text-sm text-slate-500">
                      Gradebook snapshot for the selected assessment cycle.
                    </p>
                  </div>
                </div>

                <div className="mt-5 grid gap-4 md:grid-cols-3">
                  <div className="rounded-2xl border border-slate-200 bg-white p-4">
                    <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">
                      Student Name
                    </p>
                    <p className="mt-2 text-lg font-semibold text-slate-900">
                      {report.student}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-slate-200 bg-white p-4">
                    <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">
                      Class Rank
                    </p>
                    <p className="mt-2 text-lg font-semibold text-sky-600">
                      #{report.rank}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-slate-200 bg-white p-4">
                    <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">
                      Grade
                    </p>
                    <p className="mt-2 text-lg font-semibold text-indigo-600">
                      {report.grade}
                    </p>
                  </div>
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="min-w-full text-left text-sm">
                  <thead className="bg-slate-50 text-slate-600">
                    <tr>
                      <th className="px-4 py-3 font-semibold">Subject</th>
                      <th className="px-4 py-3 font-semibold">Exam Type</th>
                      <th className="px-4 py-3 font-semibold">
                        Marks Obtained
                      </th>
                      <th className="px-4 py-3 font-semibold">Maximum Marks</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-200 bg-white">
                    {report.results.map((item) => (
                      <tr
                        key={item._id}
                        className="transition duration-200 hover:bg-slate-50/80"
                      >
                        <td className="px-4 py-3 text-slate-800">
                          {item.subjectId?.subjectName}
                        </td>
                        <td className="px-4 py-3 text-slate-700">
                          {item.examType === "unit"
                            ? "Unit Test"
                            : item.examType === "mid"
                              ? "Mid Term"
                              : "Final Exam"}
                        </td>
                        <td className="px-4 py-3 text-slate-700">
                          {item.marksObtained}
                        </td>
                        <td className="px-4 py-3 text-slate-700">
                          {item.maxMarks}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="grid gap-4 border-t border-slate-200 bg-slate-50 p-5 md:grid-cols-2 xl:grid-cols-3">
                <div className="rounded-2xl border border-slate-200 bg-white p-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">
                    Total Subjects
                  </p>
                  <p className="mt-2 text-3xl font-bold text-slate-900">
                    {report.totalSubjects}
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">
                    Total Obtained
                  </p>
                  <p className="mt-2 text-3xl font-bold text-slate-900">
                    {report.totalObtained}
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">
                    Total Maximum
                  </p>
                  <p className="mt-2 text-3xl font-bold text-slate-900">
                    {report.totalMaximum}
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">
                    Percentage
                  </p>
                  <p className="mt-2 text-3xl font-bold text-emerald-600">
                    {report.percentage}
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">
                    Grade
                  </p>
                  <p
                    className={`mt-2 text-3xl font-bold ${report.grade === "A+" ? "text-emerald-600" : report.grade === "A" ? "text-emerald-500" : report.grade === "B" ? "text-sky-600" : report.grade === "C" ? "text-amber-600" : "text-rose-600"}`}
                  >
                    {report.grade}
                  </p>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">
                    Class Rank
                  </p>
                  <p className="mt-2 text-3xl font-bold text-sky-600">
                    #{report.rank}
                  </p>
                </div>
              </div>
            </section>
          )}
        </main>
      </div>
    </div>
  );
};

export default MyReportCard;
