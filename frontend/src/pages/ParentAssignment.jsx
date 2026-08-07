import { useEffect, useState } from "react";
import axios from "axios";
import { ClipboardList, Eye, FileText, PencilLine } from "lucide-react";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";
import ModulePageHeader from "../components/layout/ModulePageHeader";

const ParentAssignment = () => {
  const [assignments, setAssignments] = useState([]);
  const [selectedSubmission, setSelectedSubmission] = useState(null);

  const fetchAssignments = async () => {
    try {
      const token = localStorage.getItem("token");
      const res = await axios.get("/api/assignment-submissions/parent", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setAssignments(res.data.assignments);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchAssignments();
  }, []);

  return (
    <div className="flex min-h-screen bg-slate-100">
      <Sidebar />
      <div className="flex-1">
        <Navbar />
        <main className="bg-[linear-gradient(180deg,#f8fafc_0%,#f1f5f9_100%)] p-4 md:p-6 lg:p-8">
          <ModulePageHeader
            eyebrow="Assignments"
            title="Child Assignments"
            subtitle="Track your child's assignments, submission status, and details."
            icon={ClipboardList}
            badgeLabel="Homework"
            badgeIcon={FileText}
          />

          <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)]">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Total Assignments</p>
                <h2 className="mt-2 text-2xl font-semibold text-slate-900">{assignments.length}</h2>
              </div>
              <button className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition duration-200 hover:bg-slate-800">
                <PencilLine size={16} />
                Latest Assignment
              </button>
            </div>
          </section>

          <section className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)]">
            <div className="border-b border-slate-200 px-4 py-4 md:px-5">
              <h2 className="text-lg font-semibold text-slate-900">Assignment List</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Title</th>
                    <th className="px-4 py-3 font-semibold">Subject</th>
                    <th className="px-4 py-3 font-semibold">Teacher</th>
                    <th className="px-4 py-3 font-semibold">Due Date</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                    <th className="px-4 py-3 font-semibold">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white">
                  {assignments.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="px-4 py-10 text-center text-slate-500">No assignments found.</td>
                    </tr>
                  ) : (
                    assignments.map((item) => (
                      <tr key={item.assignment._id} className="transition duration-200 hover:bg-slate-50/80">
                        <td className="px-4 py-3 text-slate-700">{item.assignment.title}</td>
                        <td className="px-4 py-3 text-slate-600">{item.assignment.subjectId?.subjectName}</td>
                        <td className="px-4 py-3 text-slate-600">{item.assignment.teacherId?.name}</td>
                        <td className="px-4 py-3 text-slate-600">{new Date(item.assignment.dueDate).toLocaleDateString("en-GB")}</td>
                        <td className="px-4 py-3 text-slate-700">
                          {item.submission ? (
                            <span className="inline-flex rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                              {item.submission.status === "reviewed" ? "Reviewed" : "Submitted"}
                            </span>
                          ) : (
                            <span className="inline-flex rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700">
                              Not Submitted
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          <button
                            onClick={() => setSelectedSubmission(item)}
                            className="inline-flex items-center gap-2 rounded-2xl bg-slate-900 px-3 py-2 text-xs font-semibold text-white transition duration-200 hover:bg-slate-800"
                          >
                            <Eye size={14} />
                            View
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </section>

          {selectedSubmission && (
            <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)]">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-xl font-semibold text-slate-900">{selectedSubmission.submission ? "Child Submission" : "Assignment Details"}</h2>
                </div>
                <button
                  onClick={() => setSelectedSubmission(null)}
                  className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition duration-200 hover:bg-slate-800"
                >
                  Close
                </button>
              </div>

              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <div className="rounded-2xl bg-slate-50 p-4">
                  <p className="text-sm text-slate-500">Assignment</p>
                  <p className="mt-2 font-semibold text-slate-900">{selectedSubmission.assignment.title}</p>
                </div>
                <div className="rounded-2xl bg-slate-50 p-4">
                  <p className="text-sm text-slate-500">Subject</p>
                  <p className="mt-2 font-semibold text-slate-900">{selectedSubmission.assignment.subjectId?.subjectName}</p>
                </div>
                <div className="rounded-2xl bg-slate-50 p-4">
                  <p className="text-sm text-slate-500">Teacher</p>
                  <p className="mt-2 font-semibold text-slate-900">{selectedSubmission.assignment.teacherId?.name}</p>
                </div>
                <div className="rounded-2xl bg-slate-50 p-4">
                  <p className="text-sm text-slate-500">Due Date</p>
                  <p className="mt-2 font-semibold text-slate-900">{new Date(selectedSubmission.assignment.dueDate).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}</p>
                </div>
              </div>

              {selectedSubmission.submission ? (
                <>
                  <div className="mt-6 grid gap-4 sm:grid-cols-2">
                    <div className="rounded-2xl bg-slate-50 p-4">
                      <p className="text-sm text-slate-500">Submission Status</p>
                      <p className="mt-2 font-semibold text-slate-900">{selectedSubmission.submission.status === "reviewed" ? "Reviewed" : "Submitted"}</p>
                    </div>
                    <div className="rounded-2xl bg-slate-50 p-4">
                      <p className="text-sm text-slate-500">Submitted On</p>
                      <p className="mt-2 font-semibold text-slate-900">{new Date(selectedSubmission.submission.submittedAt).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}</p>
                    </div>
                  </div>

                  {selectedSubmission.submission.submissionText?.trim() && (
                    <div className="mt-6 rounded-2xl bg-slate-50 p-4">
                      <p className="text-sm text-slate-500">Submission Text</p>
                      <p className="mt-2 text-slate-700">{selectedSubmission.submission.submissionText}</p>
                    </div>
                  )}

                  {selectedSubmission.submission.attachment && (
                    <div className="mt-6 rounded-2xl bg-slate-50 p-4">
                      <a
                        href={`http://localhost:5001/uploads/assignments/${selectedSubmission.submission.attachment}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 rounded-2xl bg-blue-600 px-4 py-2 text-sm font-semibold text-white transition duration-200 hover:bg-blue-700"
                      >
                        <FileText size={16} />
                        View Submitted File
                      </a>
                    </div>
                  )}
                </>
              ) : (
                <div className="mt-6 rounded-2xl bg-amber-50 p-5 text-amber-700">
                  <p className="font-semibold">The child has not submitted this assignment yet.</p>
                </div>
              )}
            </section>
          )}
        </main>
      </div>
    </div>
  );
};

export default ParentAssignment;
