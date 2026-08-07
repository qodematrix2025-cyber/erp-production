import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import {
  ArrowLeft,
  CheckCircle2,
  ClipboardList,
  Clock3,
  FileText,
  UserRound,
} from "lucide-react";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";
import ModulePageHeader from "../components/layout/ModulePageHeader";

const AssignmentSubmissions = () => {
  const navigate = useNavigate();
  const { assignmentId } = useParams();

  const [assignment, setAssignment] = useState({});
  const [submissions, setSubmissions] = useState([]);

  const [totalStudents, setTotalStudents] = useState(0);
  const [submittedCount, setSubmittedCount] = useState(0);
  const [pendingCount, setPendingCount] = useState(0);

  const fetchSubmissions = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.get(
        `/api/assignment-submissions/admin/${assignmentId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      setAssignment(res.data.assignment);
      setSubmissions(res.data.submissions);

      setTotalStudents(res.data.totalStudents);
      setSubmittedCount(res.data.submittedCount);
      setPendingCount(res.data.pendingCount);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchSubmissions();
  }, []);

  return (
    <div className="flex min-h-screen bg-slate-100">
      <Sidebar />

      <div className="flex-1">
        <Navbar />

        <main className="bg-[linear-gradient(180deg,#f8fafc_0%,#f1f5f9_100%)] p-4 md:p-6 lg:p-8">
          <ModulePageHeader
            eyebrow="Academics"
            title="Assignment Monitoring"
            subtitle="Monitor assignment submissions."
            icon={ClipboardList}
            badgeLabel="Submission review"
            actions={
              <button
                type="button"
                onClick={() => navigate("/assignments")}
                className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 transition duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:bg-slate-50"
              >
                <ArrowLeft size={14} />
                Back
              </button>
            }
          />

          <section className="mb-6 grid gap-4 md:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)]">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-slate-400">
                    Totals
                  </p>
                  <p className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
                    {totalStudents}
                  </p>
                </div>

                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white">
                  <UserRound size={18} />
                </div>
              </div>

              <p className="mt-4 text-sm text-slate-500">Total Students</p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)]">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-slate-400">
                    Completion
                  </p>
                  <p className="mt-2 text-3xl font-bold tracking-tight text-emerald-600">
                    {submittedCount}
                  </p>
                </div>

                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500 text-white">
                  <CheckCircle2 size={18} />
                </div>
              </div>

              <p className="mt-4 text-sm text-slate-500">Submitted</p>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)]">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-[0.28em] text-slate-400">
                    Follow-up
                  </p>
                  <p className="mt-2 text-3xl font-bold tracking-tight text-rose-600">
                    {pendingCount}
                  </p>
                </div>

                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-rose-500 text-white">
                  <Clock3 size={18} />
                </div>
              </div>

              <p className="mt-4 text-sm text-slate-500">Not Submitted</p>
            </div>
          </section>

          <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)] md:p-6">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white">
                <ClipboardList size={18} />
              </div>

              <div>
                <h2 className="text-lg font-semibold text-slate-900">
                  Assignment Details
                </h2>
                <p className="text-sm text-slate-500">
                  Review the assignment context and submission timeline.
                </p>
              </div>
            </div>

            <div className="grid gap-3 md:grid-cols-2">
              <div className="rounded-xl bg-slate-50 p-3.5">
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">
                  Title
                </p>
                <p className="mt-2 text-sm font-semibold text-slate-900">
                  {assignment.title}
                </p>
              </div>

              <div className="rounded-xl bg-slate-50 p-3.5">
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">
                  Subject
                </p>
                <p className="mt-2 text-sm font-semibold text-slate-900">
                  {assignment.subjectId?.subjectName}
                </p>
              </div>

              <div className="rounded-xl bg-slate-50 p-3.5">
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">
                  Teacher
                </p>
                <p className="mt-2 text-sm font-semibold text-slate-900">
                  {assignment.teacherId?.name}
                </p>
              </div>

              <div className="rounded-xl bg-slate-50 p-3.5">
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">
                  Class
                </p>
                <p className="mt-2 text-sm font-semibold text-slate-900">
                  {assignment.classId?.className} -{" "}
                  {assignment.classId?.section}
                </p>
              </div>

              <div className="rounded-xl bg-slate-50 p-3.5 md:col-span-2">
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">
                  Due Date
                </p>
                <p className="mt-2 text-sm font-semibold text-slate-900">
                  {new Date(assignment.dueDate).toLocaleDateString("en-GB", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  })}
                </p>
              </div>
            </div>
          </section>

          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)]">
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Student</th>
                    <th className="px-4 py-3 font-semibold">Submitted</th>
                    <th className="px-4 py-3 font-semibold">Submitted On</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                    <th className="px-4 py-3 font-semibold">Attachment</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-200 bg-white">
                  {submissions.length === 0 ? (
                    <tr>
                      <td
                        colSpan="5"
                        className="px-4 py-10 text-center text-sm text-slate-500"
                      >
                        No submissions available for this assignment.
                      </td>
                    </tr>
                  ) : (
                    submissions.map((item) => (
                      <tr
                        key={item.studentId}
                        className="transition duration-200 hover:bg-slate-50/80"
                      >
                        <td className="px-4 py-3 font-medium text-slate-800">
                          {item.studentName}
                        </td>

                        <td className="px-4 py-3 text-slate-600">
                          {item.submitted ? "Yes" : "No"}
                        </td>

                        <td className="px-4 py-3 text-slate-600">
                          {item.submittedAt
                            ? new Date(item.submittedAt).toLocaleDateString(
                                "en-GB",
                              )
                            : "-"}
                        </td>

                        <td className="px-4 py-3">
                          {!item.submitted ? (
                            <span className="inline-flex items-center rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700">
                              Not Submitted
                            </span>
                          ) : item.status === "reviewed" ? (
                            <span className="inline-flex items-center rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                              Reviewed
                            </span>
                          ) : (
                            <span className="inline-flex items-center rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
                              Submitted
                            </span>
                          )}
                        </td>

                        <td className="px-4 py-3">
                          {item.attachment ? (
                            <a
                              href={`http://localhost:5001/uploads/assignments/${item.attachment}`}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-3 py-2 text-xs font-semibold text-white transition duration-200 hover:-translate-y-0.5 hover:bg-sky-700"
                            >
                              <FileText size={14} />
                              View File
                            </a>
                          ) : (
                            <span className="text-slate-400">-</span>
                          )}
                        </td>
                      </tr>
                    ))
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

export default AssignmentSubmissions;
