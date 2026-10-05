import { useEffect, useState } from "react";
import axios from "axios";
import { Award, ClipboardList, Percent, Trophy } from "lucide-react";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";
import ModulePageHeader from "../components/layout/ModulePageHeader";

const ParentReportCard = () => {
  const [report, setReport] = useState(null);

  async function fetchReportCard() {
    try {
      const token = sessionStorage.getItem("token");
      const res = await axios.get("/api/parents/report-card", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setReport(res.data);
    } catch (error) {
      console.log(error);
    }
  };

  

useEffect(() => {
    fetchReportCard();
  }, []);

  return (
    <div className="flex min-h-screen bg-slate-100">
      <Sidebar />
      <div className="flex-1">
        <Navbar />
        <main className="bg-[linear-gradient(180deg,#f8fafc_0%,#f1f5f9_100%)] p-4 md:p-6 lg:p-8">
          <ModulePageHeader
            eyebrow="Academics"
            title="Child Report Card"
            subtitle="View your child's grade, percentage, rank, and detailed marks."
            icon={Trophy}
            badgeLabel="Performance"
            badgeIcon={Award}
          />

          {report ? (
            <>
              <section className="mt-6 grid gap-6 md:grid-cols-4">
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)]">
                  <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Grade</p>
                  <p className="mt-3 text-3xl font-semibold text-emerald-700">{report.grade}</p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)]">
                  <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Percentage</p>
                  <p className="mt-3 text-3xl font-semibold text-sky-600">{report.percentage}%</p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)]">
                  <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Rank</p>
                  <p className="mt-3 text-3xl font-semibold text-purple-600">{report.rank}</p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)]">
                  <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Subjects</p>
                  <p className="mt-3 text-3xl font-semibold text-slate-900">{report.totalSubjects}</p>
                </div>
              </section>

              <section className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)]">
                <div className="border-b border-slate-200 px-4 py-4 md:px-5">
                  <h2 className="text-lg font-semibold text-slate-900">Marks Breakdown</h2>
                </div>
                <div className="overflow-x-auto">
                  <table className="min-w-full text-left text-sm">
                    <thead className="bg-slate-50 text-slate-600">
                      <tr>
                        <th className="px-4 py-3 font-semibold">Subject</th>
                        <th className="px-4 py-3 font-semibold">Exam Type</th>
                        <th className="px-4 py-3 font-semibold">Marks</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 bg-white">
                      {report.results.map((item) => (
                        <tr key={item._id} className="transition duration-200 hover:bg-slate-50/80">
                          <td className="px-4 py-3 text-slate-700">{item.subjectId?.subjectName}</td>
                          <td className="px-4 py-3 text-slate-600">{item.examType.replace("-", " ").replace(/\b\w/g, (c) => c.toUpperCase())}</td>
                          <td className="px-4 py-3 text-slate-700 font-semibold">{item.marksObtained} / {item.maxMarks}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </section>
            </>
          ) : (
            <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">
              <div className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-600">
                <ClipboardList size={16} />
                Loading report card...
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
};

export default ParentReportCard;
