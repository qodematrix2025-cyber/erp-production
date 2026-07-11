import { useState, useEffect } from "react";
import axios from "axios";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";

const ClassTopper = () => {
  const [classes, setClasses] = useState([]);
  const [classId, setClassId] = useState("");
  const [topperList, setTopperList] = useState([]);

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

  useEffect(() => {
    fetchClasses();
  }, []);

  const handleGetTopper = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.get(
        `http://localhost:5000/api/marks/topper/${classId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      setTopperList(res.data.topperList);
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
          <h1 className="text-3xl font-bold mb-6">Class Ranking</h1>
          <div className="bg-white p-6 rounded shadow p-6 mb-6">
            <select
              value={classId}
              onChange={(e) => setClassId(e.target.value)}
              className="w-full border p-2 rounded"
            >
              <option value="">Select Class</option>

              {classes.map((item) => (
                <option key={item._id} value={item._id}>
                  {item.className} - {item.section}
                </option>
              ))}
            </select>
            <button
              onClick={handleGetTopper}
              className="mt-4 w-full bg-indigo-600 text-white py-2 rounded hover:bg-indigo-700"
            >
              Get Topper
            </button>
          </div>
          {topperList.length > 0 && (
            <div className="bg-white rounded-lg shadow overflow-x-auto">
              <p className="px-4 pt-4 text-gray-500">
                Total Students: {topperList.length}
              </p>
              <h2 className="text-xl font-bold p-4 border-b"> Ranking List</h2>

              <table className="w-full">
                <thead>
                  <tr className="bg-gray-100">
                    <th className="p-3 text-center">Rank</th>

                    <th className="p-3 text-center">Student</th>

                    <th className="p-3 text-center">Total Marks</th>

                    <th className="p-3 text-center">Subjects</th>

                    <th className="p-3 text-center">Percentage</th>
                  </tr>
                </thead>

                <tbody>
                  {topperList.map((student) => (
                    <tr key={student.rank} className="border-b">
                      <td className="p-3 text-center font-bold">
                        {student.rank === 1
                          ? "🥇"
                          : student.rank === 2
                            ? "🥈"
                            : student.rank === 3
                              ? "🥉"
                              : student.rank}
                      </td>

                      <td className="p-3 text-center">{student.studentName}</td>

                      <td className="p-3 text-center">{student.totalMarks}</td>

                      <td className="p-3 text-center">
                        {student.totalSubjects}
                      </td>

                      <td className="p-3 text-center">{student.percentage}%</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {topperList.length === 0 && (
                <div className="bg-white rounded-lg shadow p-6 text-center text-gray-500">
                  Select a class and click <strong>Get Topper</strong> to view
                  rankings.
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ClassTopper;
