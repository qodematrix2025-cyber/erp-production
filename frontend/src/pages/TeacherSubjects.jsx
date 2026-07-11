import { useEffect, useState } from "react";
import axios from "axios";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";

const TeacherSubjects = () => {
  const [subjects, setSubjects] = useState([]);

  useEffect(() => {
    fetchSubjects();
  }, []);

  const fetchSubjects = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.get(
        "http://localhost:5000/api/subjects/teacher-subjects",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      setSubjects(res.data.subjects);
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
          <h1 className="text-2xl font-bold mb-6">My Subjects</h1>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="bg-white rounded-lg shadow p-5">
              <p className="text-gray-500">Assigned Subjects</p>
              <h2 className="text-4xl font-bold text-indigo-600">
                {subjects.length}
              </h2>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-100">
                  <th className="p-3 text-center">Subject Name</th>
                  <th className="p-3 text-center">Assigned Class</th>
                </tr>
              </thead>

              <tbody>
                {subjects.map((subject) => (
                  <tr key={subject._id} className="border-b">
                    <td className="p-3 text-center font-semibold text-indigo-600">
                      {subject.subjectName}
                    </td>

                    <td className="p-3 text-center">
                      {subject.classId ? (
                        `${subject.classId.className} - ${subject.classId.section}`
                      ) : (
                        <span className="text-red-600 font-medium">
                          Not Assigned
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {subjects.length === 0 && (
              <div className="p-8 text-center text-gray-500">
                No subjects assigned yet.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TeacherSubjects;
