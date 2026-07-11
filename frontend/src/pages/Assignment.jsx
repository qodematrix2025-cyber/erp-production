
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";

const Assignment = () => {
    const navigate = useNavigate();
    
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState("");
  const [assignments, setAssignments] = useState([]);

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

  const fetchAssignments = async (classId) => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.get(
        `http://localhost:5000/api/assignments/class/${classId}`,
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
    fetchClasses();
  }, []);

  return (
    <div className="flex min-h-screen">
      <Sidebar />

      <div className="flex-1">
        <Navbar />

        <div className="p-6">
          <div className="bg-white rounded-lg shadow p-6">
            <h1 className="text-3xl font-bold mb-6">School Assignments</h1>
            <div className="mb-6">
              <label className="block font-semibold mb-2">Select Class</label>

              <select
                value={selectedClass}
                onChange={(e) => {
                  setSelectedClass(e.target.value);
                  fetchAssignments(e.target.value);
                }}
                className="w-full border rounded-lg p-3"
              >
                <option value="">Select Class</option>

                {classes.map((cls) => (
                  <option key={cls._id} value={cls._id}>
                    {cls.className} - {cls.section}
                  </option>
                ))}
              </select>
            </div>
            {selectedClass === "" ? (
              <div className="text-center py-10 text-gray-500 font-medium">
                Please select a class to view assignments.
              </div>
            ) : (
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
                          className="border p-6 text-center text-gray-500"
                        >
                          No assignments found.
                        </td>
                      </tr>
                    ) : (
                      assignments.map((assignment) => (
                        <tr key={assignment._id}>
                          <td className="border p-3 text-center">{assignment.title}</td>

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
                            <button
                              onClick={() =>
                                navigate(
                                  `/assignment-submissions/${assignment._id}`,
                                )
                              }
                              className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded"
                            >
                              View Submissions
                            </button>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Assignment;
