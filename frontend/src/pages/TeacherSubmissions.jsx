import { useNavigate, useParams, useLocation } from "react-router-dom";
import { useEffect, useState } from "react";

import axios from "axios";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";

const TeacherSubmissions = () => {
  const [submissions, setSubmissions] = useState([]);

  const navigate = useNavigate();
  const { assignmentId } = useParams();

  const { state: assignment } = useLocation();

  const fetchSubmissions = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.get(
        `http://localhost:5000/api/assignment-submissions/assignment/${assignmentId}`,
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
      const token = localStorage.getItem("token");

      await axios.put(
        `http://localhost:5000/api/assignment-submissions/review/${submissionId}`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      alert("Submission reviewed successfully");

      fetchSubmissions();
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
          <div className="bg-white rounded-xl shadow p-6">
            {/* Header */}
            <div className="flex items-center justify-between border-b pb-4 mb-6">
              <div>
                <h1 className="text-3xl font-bold">Assignment Submissions</h1>

                <p className="text-gray-500 mt-1">
                  Review and manage student submissions.
                </p>
              </div>

              <button
                onClick={() => navigate("/teacher/assignments")}
                className="bg-gray-600 hover:bg-gray-700 text-white px-4 py-2 rounded-lg"
              >
                ← Back
              </button>
            </div>

            {/* Summary Card */}
            <div className="bg-gray-50 border rounded-lg p-5 mb-6">
              <h2 className="text-xl font-bold mb-4">Assignment Details</h2>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-gray-500">Title</p>
                  <p className="font-semibold">{assignment.title}</p>
                </div>

                <div>
                  <p className="text-gray-500">Subject</p>
                  <p className="font-semibold">
                    {assignment.subjectId?.subjectName}
                  </p>
                </div>

                <div>
                  <p className="text-gray-500">Class</p>
                  <p className="font-semibold">
                    {assignment.classId?.className} -{" "}
                    {assignment.classId?.section}
                  </p>
                </div>

                <div>
                  <p className="text-gray-500">Due Date</p>
                  <p className="font-semibold">
                    {new Date(assignment.dueDate).toLocaleDateString("en-GB")}
                  </p>
                </div>

                <div>
                  <p className="text-gray-500">Total Submissions</p>
                  <p className="font-semibold text-indigo-600">
                    {submissions.length}
                  </p>
                </div>
              </div>
            </div>

            <div className="overflow-x-auto mt-6">
              <table className="w-full border">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="border p-3">Student</th>
                    <th className="border p-3">Submission Text</th>
                    <th className="border p-3">Attachment</th>
                    <th className="border p-3">Submitted On</th>
                    <th className="border p-3">Status</th>
                    <th className="border p-3">Action</th>
                  </tr>
                </thead>

                <tbody>
                  {submissions.length === 0 ? (
                    <tr>
                      <td colSpan="6" className="text-center p-6 text-gray-500">
                        No submissions found.
                      </td>
                    </tr>
                  ) : (
                    submissions.map((submission) => (
                      <tr key={submission._id}>
                        <td className="border p-3 text-center">
                          {submission.studentId?.name}
                        </td>

                        <td className="border p-3 text-center">
                          {submission.submissionText || "-"}
                        </td>

                        <td className="border p-3 text-center">
                          {submission.attachment ? (
                            <a
                              href={`http://localhost:5000/uploads/assignments/${submission.attachment}`}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg transition"
                            >
                              📄 View File
                            </a>
                          ) : (
                            <span className="text-gray-400">No File</span>
                          )}
                        </td>

                        <td className="border p-3 text-center">
                          {new Date(submission.createdAt).toLocaleDateString(
                            "en-GB",
                          )}
                        </td>

                        <td className="border p-3 text-center">
                          {submission.status === "reviewed" ? (
                            <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm font-semibold">
                              Reviewed
                            </span>
                          ) : (
                            <span className="bg-yellow-100 text-yellow-700 px-3 py-1 rounded-full text-sm font-semibold">
                              Submitted
                            </span>
                          )}
                        </td>

                        <td className="border p-3 text-center">
                          {submission.status === "reviewed" ? (
                            <span className="text-gray-500">-</span>
                          ) : (
                            <button
                              onClick={() => handleReview(submission._id)}
                              className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded-lg"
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
        </div>
      </div>
    </div>
  );
};

export default TeacherSubmissions;
