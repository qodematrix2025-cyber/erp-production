import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";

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
        `http://localhost:5000/api/assignment-submissions/admin/${assignmentId}`,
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
    <div className="flex min-h-screen">
      <Sidebar />

      <div className="flex-1">
        <Navbar />

        <div className="p-6">
          {/* Header */}
          <div className="flex justify-between items-center mb-6">
            <div>
              <h1 className="text-3xl font-bold">Assignment Monitoring</h1>

              <p className="text-gray-500 mt-1">
                Monitor assignment submissions.
              </p>
            </div>

            <button
              onClick={() => navigate("/assignments")}
              className="bg-gray-600 hover:bg-gray-700 text-white px-5 py-2 rounded-lg"
            >
              ← Back
            </button>
          </div>

          {/* Summary Cards */}
          <div className="grid grid-cols-3 gap-4 mb-8">
            <div className="border rounded-lg p-5">
              <h3 className="text-gray-500">Total Students</h3>

              <p className="text-3xl font-bold">{totalStudents}</p>
            </div>

            <div className="border rounded-lg p-5">
              <h3 className="text-gray-500">Submitted</h3>

              <p className="text-3xl font-bold text-green-600">
                {submittedCount}
              </p>
            </div>

            <div className="border rounded-lg p-5">
              <h3 className="text-gray-500">Not Submitted</h3>

              <p className="text-3xl font-bold text-red-600">{pendingCount}</p>
            </div>
          </div>

          {/* Assignment Details */}
          <div className="border rounded-lg p-5 mb-6">
            <h2 className="text-xl font-bold mb-4">Assignment Details</h2>

            <p>
              <strong>Title:</strong> {assignment.title}
            </p>

            <p>
              <strong>Subject:</strong> {assignment.subjectId?.subjectName}
            </p>

            <p>
              <strong>Teacher:</strong> {assignment.teacherId?.name}
            </p>

            <p>
              <strong>Class:</strong>
              {assignment.classId?.className} - {assignment.classId?.section}
            </p>

            <p>
              <strong>Due Date:</strong>{" "}
              {new Date(assignment.dueDate).toLocaleDateString("en-GB", {
                day: "2-digit",
                month: "short",
                year: "numeric",
              })}
            </p>
          </div>

          {/* Students Table */}
          <div className="overflow-x-auto">
            <table className="w-full border">
              <thead className="bg-gray-100">
                <tr>
                  <th className="border p-3">Student</th>
                  <th className="border p-3">Submitted</th>
                  <th className="border p-3">Submitted On</th>
                  <th className="border p-3">Status</th>
                  <th className="border p-3">Attachment</th>
                </tr>
              </thead>

              <tbody>
                {submissions.length === 0 ? (
                  <tr>
                    <td
                      colSpan="4"
                      className="border p-6 text-center text-gray-500"
                    >
                      No students found.
                    </td>
                  </tr>
                ) : (
                  submissions.map((item) => (
                    <tr key={item.studentId}>
                      <td className="border p-3">{item.studentName}</td>

                      <td className="border p-3 text-center">
                        {item.submitted ? "✅ Yes" : "❌ No"}
                      </td>

                      <td className="border p-3 text-center">
                        {item.submittedAt
                          ? new Date(item.submittedAt).toLocaleDateString(
                              "en-GB",
                            )
                          : "-"}
                      </td>

                      <td className="border p-3 text-center">
                        {!item.submitted ? (
                          <span className="bg-red-100 text-red-700 px-3 py-1 rounded-full">
                            Not Submitted
                          </span>
                        ) : item.status === "reviewed" ? (
                          <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full">
                            Reviewed
                          </span>
                        ) : (
                          <span className="bg-yellow-100 text-yellow-700 px-3 py-1 rounded-full">
                            Submitted
                          </span>
                        )}
                      </td>
                      <td className="border p-3 text-center">
                        {item.attachment ? (
                          <a
                            href={`http://localhost:5000/uploads/assignments/${item.attachment}`}
                            target="_blank"
                            rel="noreferrer"
                            className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1 rounded"
                          >
                            View File
                          </a>
                        ) : (
                          "-"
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
  );
};

export default AssignmentSubmissions;
