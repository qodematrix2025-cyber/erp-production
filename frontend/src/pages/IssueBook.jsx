import {useEffect, useState} from "react";
import { useNotification } from "../components/layout/NotificationProvider";
import axios from "axios";
import { BookCopy, GraduationCap, Library, PlusCircle } from "lucide-react";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";
import ModulePageHeader from "../components/layout/ModulePageHeader";
import { formatStudentLabel } from "../utils/studentDisplay";

const IssueBook = () => {
  const [bookId, setBookId] = useState("");
  const { showToast, confirmAction } = useNotification();
  const [studentId, setStudentId] = useState("");

  const [books, setBooks] = useState([]);
  const [classes, setClasses] = useState([]);
  const [students, setStudents] = useState([]);

  const [selectedClass, setSelectedClass] = useState("");

  async function fetchBooks() {
    try {
      const token = sessionStorage.getItem("token");

      const res = await axios.get("/api/books", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setBooks(res.data.books);
    } catch (error) {
      console.log(error);
    }
  };

  async function fetchStudents(classId) {
    try {
      const token = sessionStorage.getItem("token");

      const res = await axios.get(
        `/api/auth/students/class/${classId}`,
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

  async function fetchClasses() {
    try {
      const token = sessionStorage.getItem("token");

      const res = await axios.get("/api/classes/classes", {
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
      const token = sessionStorage.getItem("token");

      await axios.post(
        "/api/book-issues/issue",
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

      showToast("Book Issued Successfully");

      setBookId("");
      setStudentId("");
    } catch (error) {
      console.log(error);
      showToast(error.response?.data?.message, "error");
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-100">
      <Sidebar />

      <div className="flex-1">
        <Navbar />

        <main className="bg-[linear-gradient(180deg,#f8fafc_0%,#f1f5f9_100%)] p-4 md:p-6 lg:p-8">
          <ModulePageHeader
            eyebrow="Library"
            title="Issue Book"
            subtitle="Issue a book to a student using the shared ERP issuance flow."
            icon={Library}
            badgeLabel="Issue flow"
          />

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)] md:p-6">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white">
                <BookCopy size={18} />
              </div>

              <div>
                <h2 className="text-lg font-semibold text-slate-900">
                  Book Issue Form
                </h2>
                <p className="text-sm text-slate-500">
                  Choose a class, student, and available title to complete the
                  issuance.
                </p>
              </div>
            </div>

            <div className="grid gap-4">
              <label className="grid gap-2 text-sm font-medium text-slate-700">
                Select Class
                <select
                  value={selectedClass}
                  onChange={(e) => {
                    setSelectedClass(e.target.value);
                    setStudentId("");
                    fetchStudents(e.target.value);
                  }}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 outline-none transition duration-200 focus:border-slate-300 focus:bg-white focus:ring-4 focus:ring-slate-200"
                >
                  <option value="">Select Class</option>

                  {classes.map((cls) => (
                    <option key={cls._id} value={cls._id}>
                      {cls.className} - {cls.section}
                    </option>
                  ))}
                </select>
              </label>

              <label className="grid gap-2 text-sm font-medium text-slate-700">
                Select Book
                <select
                  value={bookId}
                  onChange={(e) => setBookId(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 outline-none transition duration-200 focus:border-slate-300 focus:bg-white focus:ring-4 focus:ring-slate-200"
                >
                  <option value="">Select Book</option>

                  {books.map((book) => (
                    <option key={book._id} value={book._id}>
                      {book.title} ({book.availableCopies} Available)
                    </option>
                  ))}
                </select>
              </label>

              <label className="grid gap-2 text-sm font-medium text-slate-700">
                Select Student
                <select
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 outline-none transition duration-200 focus:border-slate-300 focus:bg-white focus:ring-4 focus:ring-slate-200 disabled:cursor-not-allowed disabled:bg-slate-100"
                  disabled={!selectedClass}
                >
                  <option value="">
                    {selectedClass ? "Select Student" : "Select Class First"}
                  </option>

                  {students.map((student) => (
                    <option key={student._id} value={student._id}>
                      {formatStudentLabel(student)}
                    </option>
                  ))}
                </select>
              </label>

              <button
                type="button"
                onClick={handleIssueBook}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-[0_12px_24px_-14px_rgba(15,23,42,0.8)] transition duration-200 hover:-translate-y-0.5 hover:bg-slate-800"
              >
                <PlusCircle size={16} />
                Issue Book
              </button>
            </div>
          </section>

          <section className="mt-6 grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)]">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">
                    Available Titles
                  </p>
                  <h3 className="mt-2 text-2xl font-bold text-slate-900">
                    {books.length}
                  </h3>
                </div>

                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
                  <Library size={18} />
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)]">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">
                    Students Loaded
                  </p>
                  <h3 className="mt-2 text-2xl font-bold text-sky-600">
                    {students.length}
                  </h3>
                </div>

                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
                  <GraduationCap size={18} />
                </div>
              </div>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
};

export default IssueBook;
