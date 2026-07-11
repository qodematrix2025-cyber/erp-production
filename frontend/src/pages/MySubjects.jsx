import { useEffect, useState } from "react";
import axios from "axios";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";

const MySubjects = () => {
  const [subjects, setSubjects] = useState([]);

  const fetchSubjects = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.get(
        "http://localhost:5000/api/subjects/my-subjects",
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

  useEffect(() => {
    fetchSubjects();
  }, []);

  return (
    <div className="flex min-h-screen">
      <Sidebar />

      <div className="flex-1">
        <Navbar />

        <div className="p-6">
          <h1 className="text-2xl font-bold mb-6">My Subjects</h1>

          <div className="bg-white rounded shadow overflow-x-auto">
            <table className="min-w-full">
              <thead>
                <tr className="bg-gray-100">
                  <th className="p-3 text-center">Subject</th>

                  <th className="p-3 text-center">Teacher</th>

                  <th className="p-3 text-center">Class</th>
                </tr>
              </thead>

              <tbody>
                {subjects.length > 0 ? (
                  subjects.map((subject) => (
                    <tr key={subject._id} className="border-b hover:bg-gray-50">
                      <td className="p-3 text-center">{subject.subjectName}</td>

                      <td className="p-3 text-center">
                        <div className="font-medium">
                          {subject.teacherId?.name || "Not Assigned"}
                        </div>

                        {subject.teacherId?.email && (
                          <div className="text-sm text-gray-500">
                            {subject.teacherId.email}
                          </div>
                        )}
                      </td>

                      <td className="p-3 text-center">
                        {subject.classId?.className} -{" "}
                        {subject.classId?.section}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="3" className="p-6 text-center text-gray-500">
                      No Subjects Assigned
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MySubjects;
