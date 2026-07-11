import { useEffect, useState } from "react";
import axios from "axios";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";

const MyReportCard = () => {
  const [report, setReport] = useState(null);

  const fetchReport = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.get(
        "http://localhost:5000/api/marks/my-report-card",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      setReport(res.data);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchReport();
  }, []);

  return (
    <div className="flex min-h-screen">
      <Sidebar />

      <div className="flex-1">
        <Navbar />

        <div className="p-6">
          <h1 className="text-2xl font-bold mb-6">My Report Card</h1>

          {report && (
            <div className="bg-white rounded shadow overflow-x-auto">
              <div className="p-6 border-b bg-gray-50">
                <h2 className="text-2xl font-bold text-indigo-700 mb-4">
                  Student Information
                </h2>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div>
                    <p className="text-gray-500">Student Name</p>

                    <p className="font-semibold text-lg">{report.student}</p>
                  </div>

                  <div>
                    <p className="text-gray-500">Class Rank</p>

                    <p className="font-semibold text-lg text-indigo-600">
                      #{report.rank}
                    </p>
                  </div>

                  <div>
                    <p className="text-gray-500">Grade</p>

                    <p className="font-semibold text-lg text-blue-600">
                      {report.grade}
                    </p>
                  </div>
                </div>
              </div>

              <table className="w-full">
                <thead>
                  <tr className="bg-gray-100">
                    <th className="p-3 text-center">Subject</th>

                    <th className="p-3 text-center">Exam Type</th>

                    <th className="p-3 text-center">Marks Obtained</th>

                    <th className="p-3 text-center">Maximum Marks</th>
                  </tr>
                </thead>

                <tbody>
                  {report.results.map((item) => (
                    <tr
                      key={item._id}
                      className="border-b hover:bg-gray-50 transition"
                    >
                      <td className="p-3 text-center">
                        {item.subjectId?.subjectName}
                      </td>

                      <td className="p-3 text-center">
                        {item.examType === "unit"
                          ? "Unit Test"
                          : item.examType === "mid"
                            ? "Mid Term"
                            : "Final Exam"}
                      </td>

                      <td className="p-3 text-center">{item.marksObtained}</td>

                      <td className="p-3 text-center">{item.maxMarks}</td>
                    </tr>
                  ))}
                </tbody>
              </table>

              <div className="grid grid-cols-2 md:grid-cols-3 gap-4 p-6 border-t">
                <div className="bg-gray-50 shadow-sm rounded-lg p-4 border border-gray-200">
                  <h3 className="text-gray-500">Total Subjects</h3>
                  <p className="text-3xl font-bold mt-2">
                    {report.totalSubjects}
                  </p>
                </div>

                <div className="bg-gray-50 shadow-sm rounded-lg p-4 border border-gray-200">
                  <h3 className="text-gray-500">Total Obtained</h3>
                  <p className="text-3xl font-bold mt-2">
                    {report.totalObtained}
                  </p>
                </div>

                <div className="bg-gray-50 shadow-sm rounded-lg p-4 border border-gray-200">
                  <h3 className="text-gray-500">Total Maximum</h3>
                  <p className="text-3xl font-bold mt-2">
                    {report.totalMaximum}
                  </p>
                </div>

                <div className="bg-gray-50 shadow-sm rounded-lg p-4 border border-gray-200">
                  <h3 className="text-gray-500">Percentage</h3>
                  <p className="text-3xl font-bold mt-2 text-green-600">
                    {report.percentage}
                  </p>
                </div>

                <div className="bg-gray-50 shadow-sm rounded-lg p-4 border border-gray-200">
                  <h3 className="text-gray-500">Grade</h3>
                  <p
                    className={`text-3xl font-bold mt-2 ${
                      report.grade === "A+"
                        ? "text-green-600"
                        : report.grade === "A"
                          ? "text-green-500"
                          : report.grade === "B"
                            ? "text-blue-600"
                            : report.grade === "C"
                              ? "text-yellow-600"
                              : "text-red-600"
                    }`}
                  >
                    {report.grade}
                  </p>
                </div>

                <div className="bg-gray-50 shadow-sm rounded-lg p-4 border border-gray-200">
                  <h3 className="text-gray-500">Class Rank</h3>
                  <p className="text-3xl font-bold mt-2 text-indigo-600">
                    #{report.rank}
                  </p>
                </div>
              </div>
              <div className="flex justify-end p-6 border-t">
                <button
                  onClick={() => window.print()}
                  className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-2 rounded-lg font-semibold transition"
                >
                  Print Report Card
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MyReportCard;
