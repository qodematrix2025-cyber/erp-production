import { useState, useEffect } from "react";
import axios from "axios";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";

const TeacherMarks = () => {
  const [students, setStudents] = useState([]);
  const [subjects, setSubjects] = useState([]);

  const [marksRecords, setMarksRecords] = useState([]);

  const [studentId, setStudentId] = useState("");
  const [subjectId, setSubjectId] = useState("");
  const [classId, setClassId] = useState("");
  const [marksObtained, setMarksObtained] = useState("");

  const [maxMarks, setMaxMarks] = useState("");
  const [examType, setExamType] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [filterSubject, setFilterSubject] = useState("");
  const [filterExam, setFilterExam] = useState("");
  const [searchStudent, setSearchStudent] = useState("");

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

  const fetchMarks = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.get(
        "http://localhost:5000/api/marks/teacher-marks",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      setMarksRecords(res.data);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchSubjects();
    fetchMarks();
  }, []);

  const handleAddMarks = async () => {
    try {
      console.log({
        studentId,
        subjectId,
        classId,
        marksObtained,
        maxMarks,
        examType,
      });
      const token = localStorage.getItem("token");

      await axios.post(
        "http://localhost:5000/api/marks/add",
        {
          studentId,
          subjectId,
          classId,
          marksObtained,
          maxMarks,
          examType,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      alert("Marks Added Successfully");

      setStudentId("");
      setSubjectId("");
      setClassId("");
      setExamType("");
      setMarksObtained("");
      setMaxMarks("");

      fetchMarks();
    } catch (error) {
      console.log("FULL ERROR:", error.response);

      console.log("ERROR DATA:", error.response?.data);

      alert(error.response?.data?.message || "Something went wrong");
    }
  };

  const handleUpdateMarks = async () => {
    try {
      const token = localStorage.getItem("token");

      await axios.put(
        `http://localhost:5000/api/marks/update/${editingId}`,
        {
          marksObtained,
          maxMarks,
          examType,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      alert("Marks Updated Successfully");

      setEditingId(null);

      setStudentId("");
      setSubjectId("");
      setClassId("");
      setExamType("");
      setMarksObtained("");
      setMaxMarks("");

      fetchMarks();
    } catch (error) {
      console.log(error);
    }
  };

  const handleEdit = (item) => {
    setEditingId(item._id);

    setStudentId(item.studentId?._id);
    setSubjectId(item.subjectId?._id);
    setClassId(item.classId?._id);

    setExamType(item.examType);
    setMarksObtained(item.marksObtained || item.marks);
    setMaxMarks(item.maxMarks || 100);
  };

  const handleDelete = async (marksId) => {
    try {
      const token = localStorage.getItem("token");

      await axios.delete(`http://localhost:5000/api/marks/delete/${marksId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      alert("Marks Deleted Successfully");

      fetchMarks();
    } catch (error) {
      console.log(error);
      alert(error.response?.data?.message);
    }
  };

  const filteredMarks = marksRecords.filter((item) => {
    const subjectMatch =
      filterSubject === "" || item.subjectId?._id === filterSubject;

    const examMatch = filterExam === "" || item.examType === filterExam;

    const studentMatch =
      searchStudent === "" ||
      item.studentId?.name?.toLowerCase().includes(searchStudent.toLowerCase());

    return subjectMatch && examMatch && studentMatch;
  });

  return (
    <div className="flex min-h-screen">
      <Sidebar />

      <div className="flex-1">
        <Navbar />

        <div className="p-6">
          <h1 className="text-2xl font-bold mb-6">Teacher Marks </h1>

          <div className="bg-white p-6 rounded-lg shadow mb-6">
            <div className="mb-3">
              <label className="block mb-2 font-medium">Subject</label>

              <select
                value={subjectId}
                onChange={(e) => {
                  const selectedId = e.target.value;

                  setSubjectId(selectedId);

                  const selectedSubject = subjects.find(
                    (subject) => subject._id === selectedId,
                  );

                  if (selectedSubject) {
                    setClassId(selectedSubject.classId._id);
                    setStudentId("");
                    fetchStudents(selectedSubject.classId._id);
                  }
                }}
                className="w-full border p-2 rounded"
              >
                <option value="">Select Subject</option>

                {subjects.map((subject) => (
                  <option key={subject._id} value={subject._id}>
                    {subject.subjectName}
                  </option>
                ))}
              </select>
            </div>

            <div className="mb-3">
              <label className="block mb-2 font-medium">Student</label>

              <select
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                className="w-full border p-2 rounded"
                disabled={!subjectId}
              >
                <option value="">
                  {subjectId ? "Select Student" : "Select Subject First"}
                </option>

                {students.map((student) => (
                  <option key={student._id} value={student._id}>
                    {student.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="mb-3">
              <label className="block mb-2 font-medium">Exam Type</label>

              <select
                value={examType}
                onChange={(e) => setExamType(e.target.value)}
                className="w-full border p-2 rounded"
              >
                <option value="">Select Exam Type</option>
                <option value="unit-test">Unit Test</option>
                <option value="midterm">Mid Term</option>
                <option value="final">Final Exam</option>
              </select>
            </div>

            <div className="mb-3">
              <label className="block mb-2 font-medium">Marks Obtained</label>

              <input
                type="number"
                value={marksObtained}
                onChange={(e) => setMarksObtained(e.target.value)}
                className="w-full border p-2 rounded"
                placeholder="Enter Marks Obtained"
              />
            </div>

            <div className="mb-3">
              <label className="block mb-2 font-medium">Maximum Marks</label>

              <input
                type="number"
                value={maxMarks}
                onChange={(e) => setMaxMarks(e.target.value)}
                className="w-full border p-2 rounded"
                placeholder="Enter Maximum Marks"
              />
            </div>

            <button
              onClick={editingId ? handleUpdateMarks : handleAddMarks}
              className="bg-indigo-600 text-white px-4 py-2 rounded"
            >
              {editingId ? "Update Marks" : "Add Marks"}
            </button>
          </div>

          <div className="bg-white rounded-lg shadow overflow-x-auto">
            <div className="bg-white p-4 rounded-lg shadow mb-4">
              <div className="grid md:grid-cols-3 gap-4">
                {/* Subject Filter */}
                <select
                  value={filterSubject}
                  onChange={(e) => setFilterSubject(e.target.value)}
                  className="border p-2 rounded"
                >
                  <option value="">All Subjects</option>

                  {subjects.map((subject) => (
                    <option key={subject._id} value={subject._id}>
                      {subject.subjectName}
                    </option>
                  ))}
                </select>

                {/* Exam Filter */}
                <select
                  value={filterExam}
                  onChange={(e) => setFilterExam(e.target.value)}
                  className="border p-2 rounded"
                >
                  <option value="">All Exams</option>
                  <option value="unit-test">Unit Test</option>
                  <option value="midterm">Mid Term</option>
                  <option value="final">Final Exam</option>
                </select>
                {/* Student Search */}
                <input
                  type="text"
                  placeholder="Search Student..."
                  value={searchStudent}
                  onChange={(e) => setSearchStudent(e.target.value)}
                  className="border p-2 rounded"
                />
              </div>
            </div>
            <h2 className="text-xl font-bold p-4 border-b">Marks Records</h2>

            <table className="w-full">
              <thead>
                <tr className="bg-gray-100">
                  <th className="p-3 text-center">Student</th>
                  <th className="p-3 text-center">Subject</th>
                  <th className="p-3 text-center">Class</th>
                  <th className="p-3 text-center">Exam</th>
                  <th className="p-3 text-center">Marks</th>
                  <th className="p-3 text-center">Actions</th>
                </tr>
              </thead>

              <tbody>
                {filteredMarks.map((item) => (
                  <tr key={item._id} className="border-b">
                    <td className="p-3 text-center font-semibold">
                      {item.studentId?.name}
                    </td>

                    <td className="p-3 text-center text-indigo-600 font-medium">
                      {item.subjectId?.subjectName}
                    </td>

                    <td className="p-3 text-center">
                      {item.classId?.className} - {item.classId?.section}
                    </td>

                    <td className="p-3 text-center capitalize">
                      {item.examType === "unit-test"
                        ? "Unit Test"
                        : item.examType === "midterm"
                          ? "Mid Term"
                          : "Final Exam"}
                    </td>

                    <td className="p-3 text-center font-semibold">
                      {item.marksObtained} / {item.maxMarks}
                    </td>

                    <td className="p-3 text-center">
                      <div className="flex justify-center gap-2">
                        <button
                          onClick={() => handleEdit(item)}
                          className="bg-yellow-500 hover:bg-yellow-600 text-white px-4 py-2 rounded transition"
                        >
                          Edit
                        </button>

                        <button
                          onClick={() => handleDelete(item._id)}
                          className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded transition"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {marksRecords.length === 0 && (
              <div className="p-8 text-center text-gray-500">
                No marks records available.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TeacherMarks;
