import { useNavigate, useParams, useLocation } from "react-router-dom";
import { useNotification } from "../components/layout/NotificationProvider";
import {useEffect, useState} from "react";

import axios from "axios";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";
import ModulePageHeader from "../components/layout/ModulePageHeader";
import { FileText } from "lucide-react";

const TeacherSubmissions = () => {
  const [submissions, setSubmissions] = useState([]);
  const { showToast, confirmAction } = useNotification();

  const navigate = useNavigate();
  const { assignmentId } = useParams();

  const { state: assignment } = useLocation();

  async function fetchSubmissions() {
    try {
      const token = sessionStorage.getItem("token");

      const res = await axios.get(
        `/api/assignment-submissions/assignment/${assignmentId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      setSubmissions(res.data.submissions);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchSubmissions();
  }, []);

  const handleReview = async (submissionId) => {
    try {
      const token = sessionStorage.getItem("token");

      await axios.put(
        `/api/assignment-submissions/review/${submissionId}`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      showToast("Submission reviewed successfully");

      fetchSubmissions();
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
            eyebrow="Assignments"
            title="Assignment Submissions"
            subtitle="Review and manage student submissions"
            icon={FileText}
            badgeLabel="Submissions"
          />

          <div className="mb-4">
            <button
              onClick={() => navigate("/teacher/assignments")}
              className="rounded-xl bg-slate-900 hover:bg-slate-800 text-white px-4 py-2"
            >
              {"<-"} Back
            </button>
          </div>

          <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)]">
            {/* Summary Card */}
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 mb-6">
              <h2 className="text-xl font-semibold text-slate-900 mb-4">
                Assignment Details
              </h2>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-slate-500">Title</p>
                  <p className="font-semibold text-slate-900">
                    {assignment.title}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-slate-500">Subject</p>
                  <p className="font-semibold text-slate-900">
                    {assignment.subjectId?.subjectName}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-slate-500">Class</p>
                  <p className="font-semibold text-slate-900">
                    {assignment.classId?.className} -{" "}
                    {assignment.classId?.section}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-slate-500">Due Date</p>
                  <p className="font-semibold text-slate-900">
                    {new Date(assignment.dueDate).toLocaleDateString("en-GB")}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-slate-500">Total Submissions</p>
                  <p className="text-xl font-semibold text-slate-900">
                    {submissions.length}
                  </p>
                </div>
              </div>
            </div>

            <div className="overflow-x-auto mt-6 rounded-2xl border border-slate-200 bg-white">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-700">
                  <tr>
                    <th className="border px-4 py-3">Student</th>
                    <th className="border px-4 py-3">Submission Text</th>
                    <th className="border px-4 py-3">Attachment</th>
                    <th className="border px-4 py-3">Submitted On</th>
                    <th className="border px-4 py-3">Status</th>
                    <th className="border px-4 py-3">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-200">
                  {submissions.length === 0 ? (
                    <tr>
                      <td
                        colSpan="6"
                        className="text-center p-6 text-slate-500"
                      >
                        No submissions found.
                      </td>
                    </tr>
                  ) : (
                    submissions.map((submission) => (
                      <tr key={submission._id} className="hover:bg-slate-50">
                        <td className="border px-4 py-3 text-center">
                          {submission.studentId?.name}
                        </td>

                        <td className="border px-4 py-3 text-center">
                          {submission.submissionText || "-"}
                        </td>

                        <td className="border px-4 py-3 text-center">
                          {submission.attachment ? (
                            <a
                              href={`http://localhost:5001/uploads/assignments/${submission.attachment}`}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-2 bg-slate-900 hover:bg-slate-800 text-white px-4 py-2 rounded-xl transition"
                            >
                              ðŸ"„ View File
                            </a>
                          ) : (
                            <span className="text-slate-400">No File</span>
                          )}
                        </td>

                        <td className="border px-4 py-3 text-center">
                          {new Date(submission.createdAt).toLocaleDateString(
                            "en-GB",
                          )}
                        </td>

                        <td className="border px-4 py-3 text-center">
                          {submission.status === "reviewed" ? (
                            <span className="bg-emerald-100 text-emerald-700 px-3 py-1 rounded-full text-sm font-semibold">
                              Reviewed
                            </span>
                          ) : (
                            <span className="bg-amber-100 text-amber-700 px-3 py-1 rounded-full text-sm font-semibold">
                              Submitted
                            </span>
                          )}
                        </td>

                        <td className="border px-4 py-3 text-center">
                          {submission.status === "reviewed" ? (
                            <span className="text-slate-500">-</span>
                          ) : (
                            <button
                              onClick={() => handleReview(submission._id)}
                              className="rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white px-4 py-2"
                            >
                              Review
                            </button>
                          )}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
};

export default TeacherSubmissions;

