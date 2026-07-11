import { useState, useEffect } from "react";
import axios from "axios";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";

const BookHistory = () => {
  const [history, setHistory] = useState([]);

  const [classes, setClasses] = useState([]);
  const [students, setStudents] = useState([]);

  const [selectedClass, setSelectedClass] = useState("");
  const [selectedStudent, setSelectedStudent] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("");

  const fetchHistory = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.get(
        "http://localhost:5000/api/book-issues/history",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          params: {
            classId: selectedClass,
            studentId: selectedStudent,
            status: selectedStatus,
          },
        },
      );

      setHistory(res.data.history);
    } catch (error) {
      console.log(error);
    }
  };

  const fetchClasses = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.get("http://localhost:5000/api/classes/classes", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setClasses(res.data);
    } catch (error) {
      console.log(error);
    }
  };

  const fetchStudents = async (classId) => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.get(
        `http://localhost:5000/api/auth/students/class/${classId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      setStudents(res.data);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchClasses();
    fetchHistory();
  }, []);

  return (
    <div className="flex min-h-screen">
      <Sidebar />

      <div className="flex-1">
        <Navbar />

        <div className="p-6">
          <h1 className="text-2xl font-bold mb-6">Book History</h1>

          <div className="bg-white rounded-lg shadow p-6 mb-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {/* Class */}
              <select
                value={selectedClass}
                onChange={(e) => {
                  setSelectedClass(e.target.value);
                  setSelectedStudent("");
                  fetchStudents(e.target.value);
                }}
                className="border rounded-lg p-3"
              >
                <option value="">All Classes</option>

                {classes.map((cls) => (
                  <option key={cls._id} value={cls._id}>
                    {cls.className} - {cls.section}
                  </option>
                ))}
              </select>

              {/* Student */}
              <select
                value={selectedStudent}
                onChange={(e) => setSelectedStudent(e.target.value)}
                disabled={!selectedClass}
                className="border rounded-lg p-3 disabled:bg-gray-100"
              >
                <option value="">
                  {selectedClass ? "All Students" : "Select Class First"}
                </option>

                {students.map((student) => (
                  <option key={student._id} value={student._id}>
                    {student.name}
                  </option>
                ))}
              </select>

              {/* Status */}
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="border rounded-lg p-3"
              >
                <option value="">All Status</option>
                <option value="issued">Issued</option>
                <option value="returned">Returned</option>
              </select>

              {/* Search */}
              <button
                onClick={fetchHistory}
                className="bg-indigo-600 hover:bg-indigo-700 text-white rounded-lg font-semibold"
              >
                Search
              </button>
            </div>
          </div>

          {history.length === 0 ? (
            <div className="bg-white p-6 rounded shadow text-center">
              <h2 className="text-xl font-semibold text-gray-600">
                No Book History Found
              </h2>
            </div>
          ) : (
            <div className="overflow-x-auto bg-white rounded shadow">
              <table className="min-w-full">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="px-4 py-3 text-left">Book</th>
                    <th className="px-4 py-3 text-left">Student</th>
                    <th className="px-4 py-3 text-left">Status</th>
                    <th className="px-4 py-3 text-left">Issue Date</th>
                    <th className="px-4 py-3 text-left">Due Date</th>
                    <th className="px-4 py-3 text-left">Return Date</th>
                    <th className="px-4 py-3 text-left">Fine</th>
                    <th className="px-4 py-3 text-left">Fine Status</th>
                  </tr>
                </thead>

                <tbody>
                  {history.map((issue) => (
                    <tr key={issue._id} className="border-t hover:bg-gray-50">
                      <td className="px-4 py-3">{issue.bookId?.title}</td>

                      <td className="px-4 py-3">
                        <div className="font-medium">
                          {issue.studentId?.name}
                        </div>

                        <div className="text-sm text-gray-500">
                          {issue.studentId?.email}
                        </div>
                      </td>

                      <td className="px-4 py-3">
                        {issue.status === "issued" ? (
                          <span className="bg-yellow-100 text-yellow-700 px-3 py-1 rounded-full text-sm font-semibold">
                            Issued
                          </span>
                        ) : (
                          <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm font-semibold">
                            Returned
                          </span>
                        )}
                      </td>

                      <td className="px-4 py-3">
                        {new Date(issue.issueDate).toLocaleDateString("en-IN")}
                      </td>

                      <td className="px-4 py-3">
                        {issue.dueDate
                          ? new Date(issue.dueDate).toLocaleDateString("en-IN")
                          : "-"}
                      </td>

                      <td className="px-4 py-3">
                        {issue.returnDate
                          ? new Date(issue.returnDate).toLocaleDateString(
                              "en-IN",
                            )
                          : "-"}
                      </td>

                      <td className="px-4 py-3">
                        {issue.fineAmount > 0 ? (
                          <span className="text-red-600 font-semibold">
                            ₹{issue.fineAmount}
                          </span>
                        ) : (
                          <span className="text-green-600 font-semibold">
                            ₹0
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        {issue.fineAmount === 0 ? (
                          <span className="text-gray-600 font-semibold">
                            No Fine
                          </span>
                        ) : issue.finePaid ? (
                          <span className="text-green-600 font-semibold">
                            Paid
                          </span>
                        ) : (
                          <span className="text-red-600 font-semibold">
                            Pending
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default BookHistory;
