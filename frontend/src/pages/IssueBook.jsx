import { useEffect, useState } from "react";
import axios from "axios";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";

const IssueBook = () => {
  const [bookId, setBookId] = useState("");
  const [studentId, setStudentId] = useState("");

  const [books, setBooks] = useState([]);
  const [classes, setClasses] = useState([]);
  const [students, setStudents] = useState([]);

  const [selectedClass, setSelectedClass] = useState("");

  const fetchBooks = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.get("http://localhost:5000/api/books", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setBooks(res.data.books);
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
    fetchBooks();
    fetchClasses();
  }, []);

  const handleIssueBook = async () => {
    try {
      const token = localStorage.getItem("token");

      await axios.post(
        "http://localhost:5000/api/book-issues/issue",
        {
          bookId,
          studentId,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      alert("Book Issued Successfully");

      setBookId("");
      setStudentId("");
    } catch (error) {
      console.log(error);
      alert(error.response?.data?.message);
    }
  };

  return (
    <div className="flex min-h-screen">
      <Sidebar />

      <div className="flex-1">
        <Navbar />

        <div className="p-6">
          <h1 className="text-2xl font-bold mb-6">Issue Book</h1>

          <form className="bg-white p-6 rounded-lg shadow">
            <div className="mb-4">
              <label>Select Class</label>

              <select
                value={selectedClass}
                onChange={(e) => {
                  setSelectedClass(e.target.value);
                  setStudentId("");
                  fetchStudents(e.target.value);
                }}
                className="w-full border p-2 rounded"
              >
                <option value="">Select Class</option>

                {classes.map((cls) => (
                  <option key={cls._id} value={cls._id}>
                    {cls.className} - {cls.section}
                  </option>
                ))}
              </select>
            </div>

            {/* Book Dropdown */}
            <div className="mb-4">
              <label>Select Book</label>

              <select
                value={bookId}
                onChange={(e) => setBookId(e.target.value)}
                className="w-full border p-2 rounded"
              >
                <option value="">Select Book</option>

                {books.map((book) => (
                  <option key={book._id} value={book._id}>
                    {book.title} ({book.availableCopies} Available)
                  </option>
                ))}
              </select>
            </div>

            {/* Student Dropdown */}
            <div className="mb-4">
              <label>Select Student</label>

              <select
                value={studentId}
                onChange={(e) => setStudentId(e.target.value)}
                className="w-full border p-2 rounded"
                disabled={!selectedClass}
              >
                <option value="">
                  {selectedClass ? "Select Student" : "Select Class First"}
                </option>

                {students.map((student) => (
                  <option key={student._id} value={student._id}>
                    {student.name}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={handleIssueBook}
              className="bg-indigo-600 text-white px-4 py-2 rounded"
            >
              Issue Book
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default IssueBook;
