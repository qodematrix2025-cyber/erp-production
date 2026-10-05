import {useState, useEffect} from "react";
import axios from "axios";
import { useNotification } from "../components/layout/NotificationProvider";
import {
  ClipboardList,
  FileText,
  Paperclip,
  Upload,
  CheckCircle2,
} from "lucide-react";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";
import ModulePageHeader from "../components/layout/ModulePageHeader";

const StudentAssignment = () => {
  const [assignments, setAssignments] = useState([]);
  const { showToast, confirmAction } = useNotification();
  const [selectedAssignment, setSelectedAssignment] = useState(null);
  const [submissionText, setSubmissionText] = useState("");
  const [file, setFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [submittedAssignments, setSubmittedAssignments] = useState([]);
  const [selectedSubmission, setSelectedSubmission] = useState(null);

  async function fetchAssignments() {
    try {
      const token = sessionStorage.getItem("token");
      const res = await axios.get(
        "/api/assignments/student",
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

  async function fetchMySubmissions() {
    try {
      const token = sessionStorage.getItem("token");
      const res = await axios.get(
        "/api/assignment-submissions/my-submissions",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      setSubmittedAssignments(res.data.submissions);
    } catch (error) {
      console.log(error);
    }
  };

  

useEffect(() => {
    fetchAssignments();
    fetchMySubmissions();
  }, []);

  const handleSubmitAssignment = async () => {
    try {
      if (!file) {
        return showToast("Please select a file", "error");
      }

      setSubmitting(true);
      const token = sessionStorage.getItem("token");
      const formData = new FormData();
      formData.append("assignmentId", selectedAssignment._id);
      formData.append("submissionText", submissionText);
      formData.append("attachment", file);

      const res = await axios.post(
        "/api/assignment-submissions/submit",
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      showToast(res.data.message, "error");
      setSubmissionText("");
      setFile(null);
      setSelectedAssignment(null);
      fetchAssignments();
      fetchMySubmissions();
    } catch (error) {
      console.log(error);
      showToast(error.response?.data?.message || "Submission failed", "error");
    } finally {
      setSubmitting(false);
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
            title="My Assignments"
            subtitle="Submit homework, review status, and view teacher feedback."
            icon={ClipboardList}
            badgeLabel="Tasks"
            badgeIcon={FileText}
          />

          <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_minmax(0,420px)]">
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)]">
              <div className="flex items-center justify-between gap-4 mb-6">
                <div>
                  <h2 className="text-xl font-semibold text-slate-900">
                    Assignment List
                  </h2>
                  <p className="text-sm text-slate-500">
                    Review active assignments and submit your work.
                  </p>
                </div>
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white">
                  <Upload size={20} />
                </div>
              </div>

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
                          className="px-4 py-10 text-center text-slate-500"
                        >
                          No assignments available.
                        </td>
                      </tr>
                    ) : (
                      assignments.map((assignment) => {
                        const submission = submittedAssignments.find(
                          (item) => item.assignmentId._id === assignment._id,
                        );
                        return (
                          <tr
                            key={assignment._id}
                            className="transition duration-200 hover:bg-slate-50"
                          >
                            <td className="px-4 py-3 text-slate-700">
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
                              {!submission ? (
                                <button
                                  onClick={() => {
                                    setSelectedAssignment(assignment);
                                    setSubmissionText("");
                                    setFile(null);
                                  }}
                                  className="inline-flex items-center gap-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white px-3 py-2 text-xs font-semibold transition duration-200"
                                >
                                  <Upload size={14} />
                                  Submit
                                </button>
                              ) : submission.status === "reviewed" ? (
                                <button
                                  onClick={() =>
                                    setSelectedSubmission(submission)
                                  }
                                  className="inline-flex items-center gap-2 rounded-2xl bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700"
                                >
                                  <CheckCircle2 size={14} />
                                  Reviewed
                                </button>
                              ) : (
                                <button
                                  onClick={() =>
                                    setSelectedSubmission(submission)
                                  }
                                  className="inline-flex items-center gap-2 rounded-2xl bg-yellow-50 px-3 py-2 text-xs font-semibold text-amber-700"
                                >
                                  Submitted
                                </button>
                              )}
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </section>

            <aside className="space-y-6">
              {selectedAssignment && (
                <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)]">
                  <div className="flex items-center justify-between gap-4 mb-5">
                    <div>
                      <h2 className="text-xl font-semibold text-slate-900">
                        Submit Assignment
                      </h2>
                      <p className="text-sm text-slate-500">
                        Upload work and add notes before submitting.
                      </p>
                    </div>
                    <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white">
                      <Paperclip size={18} />
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="rounded-2xl bg-slate-50 p-4">
                      <p className="text-sm text-slate-500">Assignment</p>
                      <p className="mt-2 font-semibold text-slate-900">
                        {selectedAssignment.title}
                      </p>
                      <p className="text-slate-600 mt-1">
                        Subject: {selectedAssignment.subjectId?.subjectName}
                      </p>
                      <p className="text-slate-600">
                        Due:{" "}
                        {new Date(
                          selectedAssignment.dueDate,
                        ).toLocaleDateString("en-GB")}
                      </p>
                    </div>

                    <div>
                      <label className="block text-sm font-semibold text-slate-700 mb-2">
                        Submission Text
                      </label>
                      <textarea
                        rows={4}
                        value={submissionText}
                        onChange={(e) => setSubmissionText(e.target.value)}
                        placeholder="Enter any comments or notes..."
                        className="w-full rounded-xl border-slate-200 bg-slate-50 focus:ring-slate-200 border p-3 text-sm text-slate-900"
                      />
                    </div>

                    <div>
                      <p className="text-sm font-semibold text-slate-700 mb-2">
                        Attachment
                      </p>
                      <input
                        id="assignmentFile"
                        type="file"
                        accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                        onChange={(e) => setFile(e.target.files[0])}
                        className="hidden"
                      />
                      <label
                        htmlFor="assignmentFile"
                        className="inline-flex items-center gap-2 rounded-xl bg-slate-900 hover:bg-slate-800 px-4 py-2 text-sm font-semibold text-white cursor-pointer"
                      >
                        <FileText size={16} />
                        Choose File
                      </label>
                      <p className="mt-3 text-sm text-slate-500">
                        {file ? file.name : "No file selected"}
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-3">
                      <button
                        onClick={handleSubmitAssignment}
                        disabled={submitting}
                        className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 px-4 py-2 text-sm font-semibold text-white transition duration-200 disabled:bg-slate-300"
                      >
                        <Upload size={16} />
                        {submitting ? "Submitting..." : "Submit"}
                      </button>
                      <button
                        onClick={() => {
                          setSelectedAssignment(null);
                          setSubmissionText("");
                          setFile(null);
                        }}
                        className="inline-flex items-center gap-2 border bg-white rounded-xl px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                </section>
              )}

              {selectedSubmission && (
                <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)]">
                  <div className="flex items-center justify-between gap-4 mb-5">
                    <div>
                      <h2 className="text-xl font-semibold text-slate-900">
                        My Submission
                      </h2>
                      <p className="text-sm text-slate-500">
                        Review submitted work and status.
                      </p>
                    </div>
                    <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white">
                      <CheckCircle2 size={18} />
                    </div>
                  </div>

                  <div className="space-y-4">
                    <div className="rounded-2xl bg-slate-50 p-4">
                      <p className="text-sm text-slate-500">Assignment</p>
                      <p className="mt-2 font-semibold text-slate-900">
                        {selectedSubmission.assignmentId?.title}
                      </p>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="rounded-2xl bg-slate-50 p-4">
                        <p className="text-sm text-slate-500">Status</p>
                        <p className="mt-2 font-semibold text-slate-900">
                          {selectedSubmission.status === "reviewed"
                            ? "Reviewed"
                            : "Submitted"}
                        </p>
                      </div>
                      <div className="rounded-2xl bg-slate-50 p-4">
                        <p className="text-sm text-slate-500">Submitted On</p>
                        <p className="mt-2 font-semibold text-slate-900">
                          {new Date(
                            selectedSubmission.createdAt,
                          ).toLocaleDateString("en-GB")}
                        </p>
                      </div>
                    </div>

                    {selectedSubmission.submissionText && (
                      <div className="rounded-2xl bg-slate-50 p-4">
                        <p className="text-sm text-slate-500">
                          Submission Notes
                        </p>
                        <p className="mt-2 text-slate-700">
                          {selectedSubmission.submissionText}
                        </p>
                      </div>
                    )}

                    <div className="rounded-2xl bg-slate-50 p-4">
                      <p className="text-sm text-slate-500">Attachment</p>
                      <div className="mt-2">
                        {selectedSubmission.attachment ? (
                          <a
                            href={`http://localhost:5001/uploads/assignments/${selectedSubmission.attachment}`}
                            target="_blank"
                            rel="noreferrer"
                            className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800"
                          >
                            <FileText size={16} />
                            View Attachment
                          </a>
                        ) : (
                          <span className="text-slate-500">No attachment</span>
                        )}
                      </div>
                    </div>

                    <button
                      onClick={() => setSelectedSubmission(null)}
                      className="inline-flex items-center gap-2 rounded-2xl bg-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-300"
                    >
                      Close
                    </button>
                  </div>
                </section>
              )}
            </aside>
          </div>
        </main>
      </div>
    </div>
  );
};

export default StudentAssignment;
