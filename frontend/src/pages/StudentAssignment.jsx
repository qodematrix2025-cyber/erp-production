import { useState, useEffect } from "react";
import axios from "axios";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";

const StudentAssignment = () => {
  const [assignments, setAssignments] = useState([]);
  const [selectedAssignment, setSelectedAssignment] = useState(null);
  const [submissionText, setSubmissionText] = useState("");
  const [file, setFile] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [submittedAssignments, setSubmittedAssignments] = useState([]);
  const [selectedSubmission, setSelectedSubmission] = useState(null);

  const fetchAssignments = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.get(
        "http://localhost:5000/api/assignments/student",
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

  useEffect(() => {
    fetchAssignments();
    fetchMySubmissions();
  }, []);

  const handleSubmitAssignment = async () => {
    try {
      if (!file) {
        return alert("Please select a file");
      }

      setSubmitting(true);

      const token = localStorage.getItem("token");

      const formData = new FormData();

      formData.append("assignmentId", selectedAssignment._id);
      formData.append("submissionText", submissionText);
      formData.append("attachment", file);

      const res = await axios.post(
        "http://localhost:5000/api/assignment-submissions/submit",
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      alert(res.data.message);

      setSubmissionText("");
      setFile(null);
      setSelectedAssignment(null);

      fetchAssignments();
      fetchMySubmissions();
    } catch (error) {
      console.log(error);
      alert(error.response?.data?.message || "Submission failed");
    } finally {
      setSubmitting(false);
    }
  };

  const fetchMySubmissions = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.get(
        "http://localhost:5000/api/assignment-submissions/my-submissions",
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

  return (
    <div className="flex min-h-screen">
      <Sidebar />

      <div className="flex-1">
        <Navbar />

        <div className="p-6">
          <div className="bg-white rounded-lg shadow p-6">
            <h1 className="text-3xl font-bold mb-6">My Assignments</h1>

            <div className="overflow-x-auto mt-6">
              <table className="w-full border">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="border p-3">Title</th>
                    <th className="border p-3">Subject</th>
                    <th className="border p-3">Teacher</th>
                    <th className="border p-3">Due Date</th>
                    <th className="border p-3">Action</th>
                  </tr>
                </thead>

                <tbody>
                  {assignments.length === 0 ? (
                    <tr>
                      <td
                        colSpan="5"
                        className="text-center py-6 text-gray-500 font-medium"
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
                        <tr key={assignment._id}>
                          <td className="border p-3 text-center">
                            {assignment.title}
                          </td>

                          <td className="border p-3 text-center">
                            {assignment.subjectId?.subjectName}
                          </td>

                          <td className="border p-3 text-center">
                            {assignment.teacherId?.name}
                          </td>

                          <td className="border p-3 text-center">
                            {new Date(assignment.dueDate).toLocaleDateString(
                              "en-GB",
                              {
                                day: "2-digit",
                                month: "short",
                                year: "numeric",
                              },
                            )}
                          </td>

                          <td className="border p-3 text-center">
                            {!submission ? (
                              <button
                                onClick={() => {
                                  setSelectedAssignment(assignment);
                                  setSubmissionText("");
                                  setFile(null);
                                }}
                                className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded"
                              >
                                Submit
                              </button>
                            ) : submission.status === "reviewed" ? (
                              <button
                                onClick={() =>
                                  setSelectedSubmission(submission)
                                }
                                className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded"
                              >
                                Reviewed ✓
                              </button>
                            ) : (
                              <button
                                onClick={() =>
                                  setSelectedSubmission(submission)
                                }
                                className="bg-yellow-500 hover:bg-yellow-600 text-white px-4 py-2 rounded"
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
            {selectedAssignment && (
              <div className="bg-white shadow rounded-lg p-6 mt-8">
                <h2 className="text-2xl font-bold mb-4">Submit Assignment</h2>

                <div className="bg-gray-50 border rounded-lg p-4 mb-5">
                  <h3 className="font-semibold text-lg">
                    {selectedAssignment.title}
                  </h3>

                  <p className="text-gray-600 mt-1">
                    Subject: {selectedAssignment.subjectId?.subjectName}
                  </p>

                  <p className="text-gray-600">
                    Due Date:{" "}
                    {new Date(selectedAssignment.dueDate).toLocaleDateString(
                      "en-GB",
                    )}
                  </p>
                </div>

                <div className="mb-5">
                  <label className="block text-lg font-semibold mb-2">
                    Submission Text{" "}
                    <span className="text-gray-500">(Optional)</span>
                  </label>

                  <textarea
                    rows={5}
                    value={submissionText}
                    onChange={(e) => setSubmissionText(e.target.value)}
                    placeholder="Write your submission details here..."
                    className="w-full border rounded-lg p-3"
                  />
                </div>
                <div className="mb-5">
                  <label className="block text-lg font-semibold mb-2">
                    Attachment <span className="text-red-500">*</span>
                  </label>

                  <input
                    id="assignmentFile"
                    type="file"
                    accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                    onChange={(e) => setFile(e.target.files[0])}
                    className="hidden"
                  />

                  <label
                    htmlFor="assignmentFile"
                    className="inline-block bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2 rounded-lg cursor-pointer"
                  >
                    Choose File
                  </label>

                  {file ? (
                    <p className="mt-3 text-green-600 font-medium">
                      📎 {file.name}
                    </p>
                  ) : (
                    <p className="mt-3 text-gray-500">No file selected</p>
                  )}

                  <p className="text-sm text-gray-500 mt-2">
                    Accepted: PDF, DOC, DOCX, JPG, PNG
                  </p>
                </div>

                <div className="flex gap-4 mt-4">
                  <button
                    onClick={handleSubmitAssignment}
                    disabled={submitting}
                    className="bg-green-600 hover:bg-green-700 disabled:bg-gray-400 text-white px-6 py-2 rounded-lg"
                  >
                    {submitting ? "Submitting..." : "Submit Assignment"}
                  </button>

                  <button
                    onClick={() => {
                      setSelectedAssignment(null);
                      setSubmissionText("");
                      setFile(null);
                    }}
                    className="bg-gray-600 hover:bg-gray-700 text-white px-6 py-2 rounded-lg"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
            {selectedSubmission && (
              <div className="bg-white shadow rounded-lg p-6 mt-8">
                <h2 className="text-2xl font-bold mb-4">My Submission</h2>

                <div className="space-y-3">
                  <p>
                    <strong>Assignment:</strong>{" "}
                    {selectedSubmission.assignmentId?.title}
                  </p>
                 

                  <p className="flex items-center gap-2">
                    <strong>Status:</strong>

                    {selectedSubmission.status === "reviewed" ? (
                      <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full">
                        Reviewed
                      </span>
                    ) : (
                      <span className="bg-yellow-100 text-yellow-700 px-3 py-1 rounded-full">
                        Submitted
                      </span>
                    )}
                  </p>

                  <p>
                    <strong>Submitted On:</strong>{" "}
                    {new Date(selectedSubmission.createdAt).toLocaleDateString(
                      "en-GB",
                    )}
                  </p>

                  {selectedSubmission.submissionText && (
                    <div className="mt-4">
                      <strong>Submission Text</strong>

                      <p className="border rounded-lg p-3 mt-2">
                        {selectedSubmission.submissionText}
                      </p>
                    </div>
                  )}

                  <div>
                    <strong>Attachment</strong>

                    <div className="mt-2">
                      {selectedSubmission.attachment ? (
                        <a
                          href={`http://localhost:5000/uploads/assignments/${selectedSubmission.attachment}`}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-block bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
                        >
                          📄 View Attachment
                        </a>
                      ) : (
                        "No attachment"
                      )}
                    </div>
                  </div>

                  <button
                    onClick={() => setSelectedSubmission(null)}
                    className="bg-gray-600 hover:bg-gray-700 text-white px-6 py-2 rounded-lg"
                  >
                    Close
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentAssignment;
