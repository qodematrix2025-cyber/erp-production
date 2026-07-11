import { useEffect, useState } from "react";
import axios from "axios";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";

const ParentReportCard = () => {
  const [report, setReport] = useState(null);

  useEffect(() => {
    fetchReportCard();
  }, []);

  const fetchReportCard = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.get(
        "http://localhost:5000/api/parents/report-card",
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

  return (
    <div className="flex min-h-screen">
      <Sidebar />

      <div className="flex-1">
        <Navbar />

        <div className="p-6">
          <h1 className="text-3xl font-bold mb-6">Child Report Card</h1>

          {report && (
            <>
              {/* Summary Cards */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                <div className="bg-white p-4 rounded shadow">
                  <h3 className="text-gray-500">Grade</h3>
                  <p className="text-3xl font-bold text-green-600">
                    {report.grade}
                  </p>
                </div>

                <div className="bg-white p-4 rounded shadow">
                  <h3 className="text-gray-500">Percentage</h3>
                  <p className="text-3xl font-bold text-blue-600">
                    {report.percentage}
                  </p>
                </div>

                <div className="bg-white p-4 rounded shadow">
                  <h3 className="text-gray-500">Rank</h3>
                  <p className="text-3xl font-bold text-purple-600">
                    {report.rank}
                  </p>
                </div>

                <div className="bg-white p-4 rounded shadow">
                  <h3 className="text-gray-500">Subjects</h3>
                  <p className="text-3xl font-bold">{report.totalSubjects}</p>
                </div>
              </div>

              {/* Marks Table */}
              <div className="bg-white rounded-lg shadow overflow-x-auto">
                <table className="w-full">
                  <thead>
                    <tr className="bg-gray-100">
                      <th className="p-3 text-center">Subject</th>

                      <th className="p-3 text-center">Exam Type</th>

                      <th className="p-3 text-center">Marks</th>
                    </tr>
                  </thead>

                  <tbody>
                    {report.results.map((item) => (
                      <tr key={item._id} className="border-b">
                        <td className="p-3 text-center">
                          {item.subjectId?.subjectName}
                        </td>

                        <td className="p-3 text-center">
                          {item.examType
                            .replace("-", " ")
                            .replace(/\b\w/g, (c) => c.toUpperCase())}
                        </td>

                        <td className="p-3 text-center font-semibold">
                          {item.marksObtained} / {item.maxMarks}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default ParentReportCard;
