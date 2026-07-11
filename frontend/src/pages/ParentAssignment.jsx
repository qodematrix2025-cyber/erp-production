import { useEffect, useState } from "react";
import axios from "axios";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";

const ParentAssignment = () => {
  const [assignments, setAssignments] = useState([]);
  const [selectedSubmission, setSelectedSubmission] = useState(null);

  const fetchAssignments = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.get(
        "http://localhost:5000/api/assignment-submissions/parent",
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
  }, []);

  return (
    <div className="flex min-h-screen">
      <Sidebar />

      <div className="flex-1">
        <Navbar />

        <div className="p-6">
          <div className="bg-white rounded-lg shadow p-6">
            <h1 className="text-3xl font-bold">Child Assignments</h1>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full border">
              <thead className="bg-gray-100">
                <tr>
                  <th className="border p-3">Title</th>

                  <th className="border p-3">Subject</th>

                  <th className="border p-3">Teacher</th>

                  <th className="border p-3">Due Date</th>

                  <th className="border p-3">Status</th>

                  <th className="border p-3">Action</th>
                </tr>
              </thead>

              <tbody>
                {assignments.length === 0 ? (
                  <tr>
                    <td colSpan="6" className="text-center py-6 text-gray-500">
                      No assignments found.
                    </td>
                  </tr>
                ) : (
                  assignments.map((item) => (
                    <tr key={item.assignment._id}>
                      <td className="border p-3">{item.assignment.title}</td>

                      <td className="border p-3">
                        {item.assignment.subjectId?.subjectName}
                      </td>

                      <td className="border p-3">
                        {item.assignment.teacherId?.name}
                      </td>

                      <td className="border p-3">
                        {new Date(item.assignment.dueDate).toLocaleDateString(
                          "en-GB",
                        )}
                      </td>

                      <td className="border p-3 text-center">
                        {item.submission ? (
                          item.submission.status === "reviewed" ? (
                            <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full">
                              Reviewed
                            </span>
                          ) : (
                            <span className="bg-yellow-100 text-yellow-700 px-3 py-1 rounded-full">
                              Submitted
                            </span>
                          )
                        ) : (
                          <span className="bg-red-100 text-red-700 px-3 py-1 rounded-full">
                            Not Submitted
                          </span>
                        )}
                      </td>

                      <td className="border p-3 text-center">
                        <button
                          onClick={() => setSelectedSubmission(item)}
                          className={`text-white px-4 py-2 rounded ${
                            item.submission
                              ? "bg-blue-600 hover:bg-blue-700"
                              : "bg-gray-600 hover:bg-gray-700"
                          }`}
                        >
                          {item.submission
                            ? "View Submission"
                            : "View Assignment"}
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          {selectedSubmission && (
            <div className="bg-white shadow rounded-lg p-6 mt-8">
              <h2 className="text-2xl font-bold mb-6">
                {selectedSubmission.submission
                  ? "Child Submission"
                  : "Assignment Details"}
              </h2>

              {/* Assignment Details */}
              <div className="mb-6">
                <p className="mb-2">
                  <strong>Assignment:</strong>{" "}
                  {selectedSubmission.assignment.title}
                </p>

                <p className="mb-2">
                  <strong>Subject:</strong>{" "}
                  {selectedSubmission.assignment.subjectId?.subjectName}
                </p>

                <p className="mb-2">
                  <strong>Teacher:</strong>{" "}
                  {selectedSubmission.assignment.teacherId?.name}
                </p>

                <p className="mb-2">
                  <strong>Due Date:</strong>{" "}
                  {new Date(
                    selectedSubmission.assignment.dueDate,
                  ).toLocaleDateString("en-GB", {
                    day: "2-digit",
                    month: "short",
                    year: "numeric",
                  })}
                </p>
              </div>

              {selectedSubmission.submission ? (
                <>
                  {/* Status */}
                  <div className="mb-5">
                    <p className="mb-2">
                      <strong>Status:</strong>{" "}
                      <span
                        className={`px-3 py-1 rounded-full text-sm font-medium ${
                          selectedSubmission.submission.status === "reviewed"
                            ? "bg-green-100 text-green-700"
                            : "bg-yellow-100 text-yellow-700"
                        }`}
                      >
                        {selectedSubmission.submission.status === "reviewed"
                          ? "Reviewed"
                          : "Submitted"}
                      </span>
                    </p>

                    <p>
                      <strong>Submitted On:</strong>{" "}
                      {new Date(
                        selectedSubmission.submission.submittedAt,
                      ).toLocaleDateString("en-GB", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </p>
                  </div>

                 
                  {/* Submission Text */}
                  {selectedSubmission.submission.submissionText?.trim() && (
                    <div className="mb-6">
                      <h3 className="font-semibold text-lg mb-2">
                        Submission Text
                      </h3>

                      <div className="bg-gray-50 border rounded-lg p-4">
                        {selectedSubmission.submission.submissionText}
                      </div>
                    </div>
                  )}

                  {/* Attachment */}
                  {selectedSubmission.submission.attachment && (
                    <div className="mb-6">
                      <h3 className="font-semibold text-lg mb-3">Attachment</h3>

                      <a
                        href={`http://localhost:5000/uploads/assignments/${selectedSubmission.submission.attachment}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg"
                      >
                        📄 View Submitted File
                      </a>
                    </div>
                  )}
                </>
              ) : (
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-5 mb-6">
                  <p className="text-yellow-700 font-medium">
                    ⚠️ The child has not submitted this assignment yet.
                  </p>
                </div>
              )}

              <button
                onClick={() => setSelectedSubmission(null)}
                className="bg-gray-600 hover:bg-gray-700 text-white px-5 py-2 rounded-lg"
              >
                Close
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ParentAssignment;
