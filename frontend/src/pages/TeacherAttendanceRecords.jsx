import { useEffect, useState } from "react";
import axios from "axios";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";

const TeacherAttendanceRecords = () => {
  const [attendance, setAttendance] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [classes, setClasses] = useState([]);
  const [selectedClass, setSelectedClass] = useState("");
  const [selectedSubject, setSelectedSubject] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
  const [searched, setSearched] = useState(false);

  const fetchAttendanceHistory = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.get(
        "http://localhost:5000/api/attendance/teacher-records",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      setAttendance(res.data.attendance);
    } catch (error) {
      console.log(error);
    }
  };

  const searchAttendance = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.get(
        "http://localhost:5000/api/attendance/teacher-records",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          params: {
            classId: selectedClass,
            subjectId: selectedSubject,
            date: selectedDate,
          },
        },
      );

      setAttendance(res.data.attendance);
    } catch (error) {
      console.log(error);
    }
  };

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

      const uniqueClasses = [
        ...new Map(
          res.data.subjects.map((item) => [item.classId._id, item.classId]),
        ).values(),
      ];

      setClasses(uniqueClasses);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchAttendanceHistory();
    fetchSubjects();
  }, []);

  const isFiltered =
    searched && selectedClass && selectedSubject && selectedDate;

  const totalStudents = attendance.length;

  const presentStudents = attendance.filter(
    (a) => a.status === "present",
  ).length;

  const absentStudents = attendance.filter((a) => a.status === "absent").length;

  const selectedClassObj = classes.find((cls) => cls._id === selectedClass);

  const selectedSubjectObj = subjects.find(
    (sub) => sub._id === selectedSubject,
  );

  return (
    <div className="flex min-h-screen">
      <Sidebar />

      <div className="flex-1">
        <Navbar />

        <div className="p-6">
          <h1 className="text-2xl font-bold mb-6">
            Student Attendance Records
          </h1>

          {/* Summary Cards */}
          <div className="grid gap-4 mb-6 md:grid-cols-3">
            <div className="bg-white shadow rounded-lg p-5">
              <h2 className="text-gray-500">
                {isFiltered ? "Students" : "Total Records"}
              </h2>

              <p className="text-4xl font-bold text-indigo-600">
                {totalStudents}
              </p>
            </div>

            <div className="bg-white shadow rounded-lg p-5">
              <h2 className="text-gray-500">
                {isFiltered ? "Present" : "Present Records"}
              </h2>

              <p className="text-4xl font-bold text-green-600">
                {presentStudents}
              </p>
            </div>

            <div className="bg-white shadow rounded-lg p-5">
              <h2 className="text-gray-500">
                {isFiltered ? "Absent" : "Absent Records"}
              </h2>

              <p className="text-4xl font-bold text-red-600">
                {absentStudents}
              </p>
            </div>
          </div>

          {/* Filters */}
          <div className="bg-white rounded-lg shadow p-6 mb-6">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {/* Class */}

              <select
                value={selectedClass}
                onChange={(e) => {
                  setSelectedClass(e.target.value);
                  setSelectedSubject("");
                  setSelectedDate("");
                  setSearched(false);
                }}
                className="border rounded-lg p-3"
              >
                <option value="">Select Class</option>

                {classes.map((cls) => (
                  <option key={cls._id} value={cls._id}>
                    {cls.className} - {cls.section}
                  </option>
                ))}
              </select>

              {/* Subject */}

              <select
                value={selectedSubject}
                disabled={!selectedClass}
                onChange={(e) => {
                  setSelectedSubject(e.target.value);
                  setSearched(false);
                }}
                className="border rounded-lg p-3"
              >
                <option value="">Select Subject</option>

                {subjects
                  .filter(
                    (subject) =>
                      !selectedClass || subject.classId._id === selectedClass,
                  )
                  .map((subject) => (
                    <option key={subject._id} value={subject._id}>
                      {subject.subjectName}
                    </option>
                  ))}
              </select>

              {/* Date */}

              <input
                type="date"
                value={selectedDate}
                onChange={(e) => {
                  setSelectedDate(e.target.value);
                  setSearched(false);
                }}
                className="border rounded-lg p-3"
              />

              <button
                onClick={() => {
                  setSearched(true);
                  searchAttendance();
                }}
                disabled={!selectedClass || !selectedSubject || !selectedDate}
                className={`rounded-lg text-white transition-all duration-200 ${
                  !selectedClass || !selectedSubject || !selectedDate
                    ? "bg-gray-400 cursor-not-allowed"
                    : "bg-indigo-600 hover:bg-indigo-700 hover:scale-95 active:scale-90"
                }`}
              >
                Search
              </button>
            </div>
          </div>
          {isFiltered && (
            <div className="mb-4 px-4 py-3 rounded-lg bg-blue-50 border border-blue-200 text-blue-700 font-medium">
              Showing Results →
              <span className="font-semibold">
                {" "}
                Class: {selectedClassObj?.className} -{" "}
                {selectedClassObj?.section}
              </span>
              {" | "}
              <span className="font-semibold">
                Subject: {selectedSubjectObj?.subjectName}
              </span>
              {" | "}
              <span className="font-semibold">
                Date:{" "}
                {new Date(selectedDate).toLocaleDateString("en-GB", {
                  day: "2-digit",
                  month: "short",
                  year: "numeric",
                })}
              </span>
            </div>
          )}

          {/* Attendance Table */}

          <div className="bg-white rounded-lg shadow overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-100">
                  <th className="p-3 text-center">Student</th>

                  {!isFiltered && (
                    <>
                      <th className="p-3 text-center">Subject</th>
                      <th className="p-3 text-center">Class</th>
                    </>
                  )}

                  <th className="p-3 text-center">Status</th>

                  {!isFiltered && <th className="p-3 text-center">Date</th>}
                </tr>
              </thead>

              <tbody>
                {attendance.map((record) => (
                  <tr key={record._id} className="border-b">
                    <td className="p-3 text-center">
                      {record.studentId?.name}
                    </td>

                    {!isFiltered && (
                      <>
                        <td className="p-3 text-center">
                          {record.subjectId?.subjectName}
                        </td>

                        <td className="p-3 text-center">
                          {record.classId?.className} -{" "}
                          {record.classId?.section}
                        </td>
                      </>
                    )}

                    <td className="p-3 text-center">
                      <span
                        className={`px-3 py-1 rounded-full text-sm font-semibold ${
                          record.status === "present"
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {record.status === "present" ? "Present" : "Absent"}
                      </span>
                    </td>

                    {!isFiltered && (
                      <td className="p-3 text-center">
                        {new Date(record.date).toLocaleDateString("en-GB")}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>

            {attendance.length === 0 && (
              <p className="text-center p-6">No attendance records found</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TeacherAttendanceRecords;
