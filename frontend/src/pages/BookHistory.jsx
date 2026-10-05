import { useState, useEffect } from "react";
import axios from "axios";
import { BookOpenText, GraduationCap, Search, Wallet } from "lucide-react";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";
import ModulePageHeader from "../components/layout/ModulePageHeader";
import { formatStudentLabel } from "../utils/studentDisplay";

const BookHistory = () => {
  const [history, setHistory] = useState([]);

  const [classes, setClasses] = useState([]);
  const [students, setStudents] = useState([]);

  const [selectedClass, setSelectedClass] = useState("");
  const [selectedStudent, setSelectedStudent] = useState("");
  const [selectedStatus, setSelectedStatus] = useState("");

  async function fetchHistory() {
    try {
      const token = sessionStorage.getItem("token");

      const res = await axios.get(
        "/api/book-issues/history",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          params: {
            classId: selectedClass,
            studentId: selectedStudent,
            status: selectedStatus,
          },
        },
      );

      setHistory(res.data.history);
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

  const markFinePaid = async (issueId) => {
    try {
      const token = sessionStorage.getItem("token");

      await axios.put(
        `/api/book-issues/fine-paid/${issueId}`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      fetchHistory();
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchClasses();
    fetchHistory();
  }, []);

  return (
    <div className="flex min-h-screen bg-slate-100">
      <Sidebar />

      <div className="flex-1">
        <Navbar />

        <main className="bg-[linear-gradient(180deg,#f8fafc_0%,#f1f5f9_100%)] p-4 md:p-6 lg:p-8">
          <ModulePageHeader
            eyebrow="Library"
            title="Book History"
            subtitle="View all issued and returned books, manage fines, and track library transactions."
            icon={BookOpenText}
            badgeLabel="History ledger"
          />

          <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)] md:p-6">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white">
                <GraduationCap size={18} />
              </div>

              <div>
                <h2 className="text-lg font-semibold text-slate-900">
                  Filter Ledger
                </h2>
                <p className="text-sm text-slate-500">
                  Filter library records by class, student, and issue status.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-4">
              <select
                value={selectedClass}
                onChange={(e) => {
                  setSelectedClass(e.target.value);
                  setSelectedStudent("");
                  fetchStudents(e.target.value);
                }}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-700 outline-none transition duration-200 focus:border-slate-300 focus:bg-white focus:ring-4 focus:ring-slate-200"
              >
                <option value="">All Classes</option>

                {classes.map((cls) => (
                  <option key={cls._id} value={cls._id}>
                    {cls.className} - {cls.section}
                  </option>
                ))}
              </select>

              <select
                value={selectedStudent}
                onChange={(e) => setSelectedStudent(e.target.value)}
                disabled={!selectedClass}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-700 outline-none transition duration-200 focus:border-slate-300 focus:bg-white focus:ring-4 focus:ring-slate-200 disabled:cursor-not-allowed disabled:bg-slate-100"
              >
                <option value="">
                  {selectedClass ? "All Students" : "Select Class First"}
                </option>

                {students.map((student) => (
                  <option key={student._id} value={student._id}>
                    {formatStudentLabel(student)}
                  </option>
                ))}
              </select>

              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-700 outline-none transition duration-200 focus:border-slate-300 focus:bg-white focus:ring-4 focus:ring-slate-200"
              >
                <option value="">All Status</option>
                <option value="issued">Issued</option>
                <option value="returned">Returned</option>
              </select>

              <button
                onClick={fetchHistory}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-[0_12px_24px_-14px_rgba(15,23,42,0.8)] transition duration-200 hover:-translate-y-0.5 hover:bg-slate-800"
              >
                <Search size={16} />
                Search
              </button>
            </div>
          </section>

          {history.length === 0 ? (
            <section className="rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-4 py-10 text-center">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-white text-slate-500 shadow-sm">
                <BookOpenText size={18} />
              </div>
              <h2 className="mt-4 text-lg font-semibold text-slate-700">
                No Book History Found
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Adjust the filters to load the relevant library history.
              </p>
            </section>
          ) : (
            <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)]">
              <div className="overflow-x-auto">
                <table className="min-w-full text-left text-sm">
                  <thead className="bg-slate-50 text-slate-600">
                    <tr>
                      <th className="px-4 py-3 font-semibold">Book</th>
                      <th className="px-4 py-3 font-semibold">Student</th>
                      <th className="px-4 py-3 font-semibold">Status</th>
                      <th className="px-4 py-3 font-semibold">Issue Date</th>
                      <th className="px-4 py-3 font-semibold">Due Date</th>
                      <th className="px-4 py-3 font-semibold">Return Date</th>
                      <th className="px-4 py-3 font-semibold">Fine</th>
                      <th className="px-4 py-3 font-semibold">Fine Status</th>
                      <th className="px-4 py-3 font-semibold">Action</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-200 bg-white">
                    {history.map((issue) => (
                      <tr
                        key={issue._id}
                        className="transition duration-200 hover:bg-slate-50/80"
                      >
                        <td className="px-4 py-3 font-medium text-slate-800">
                          {issue.bookId?.title}
                        </td>

                        <td className="px-4 py-3">
                          <div className="font-semibold text-slate-800">
                            {issue.studentId?.name}
                          </div>

                          <div className="mt-1 text-xs text-slate-500">
                            {issue.studentId?.email}
                          </div>
                        </td>

                        <td className="px-4 py-3">
                          {issue.status === "issued" ? (
                            <span className="inline-flex items-center rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
                              Issued
                            </span>
                          ) : (
                            <span className="inline-flex items-center rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                              Returned
                            </span>
                          )}
                        </td>

                        <td className="px-4 py-3 text-slate-600">
                          {new Date(issue.issueDate).toLocaleDateString(
                            "en-IN",
                          )}
                        </td>

                        <td className="px-4 py-3 text-slate-600">
                          {issue.dueDate
                            ? new Date(issue.dueDate).toLocaleDateString(
                                "en-IN",
                              )
                            : "-"}
                        </td>

                        <td className="px-4 py-3 text-slate-600">
                          {issue.returnDate
                            ? new Date(issue.returnDate).toLocaleDateString(
                                "en-IN",
                              )
                            : "-"}
                        </td>

                        <td className="px-4 py-3">
                          {issue.currentFine > 0 ? (
                            <span className="inline-flex rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700">
                              Rupe{issue.currentFine}
                            </span>
                          ) : (
                            <span className="inline-flex rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                              â‚¹0
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          {issue.currentFine === 0 ? (
                            <span className="inline-flex rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                              No Fine
                            </span>
                          ) : issue.finePaid ? (
                            <span className="inline-flex rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                              Paid
                            </span>
                          ) : (
                            <span className="inline-flex rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700">
                              Pending
                            </span>
                          )}
                        </td>
                       <td className="px-4 py-3">
  {issue.status === "returned" ? (
    issue.currentFine > 0 ? (
      issue.finePaid ? (
        <span className="inline-flex items-center rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
          âœ" Paid
        </span>
      ) : (
        <button
          onClick={() => markFinePaid(issue._id)}
          className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-3 py-2 text-xs font-semibold text-white transition duration-200 hover:bg-sky-700"
        >
          <Wallet size={14} />
          Mark Fine Paid
        </button>
      )
    ) : (
      <span className="text-slate-400">â€"</span>
    )
  ) : (
    <span className="text-slate-400">â€"</span>
  )}
</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </main>
      </div>
    </div>
  );
};

export default BookHistory;

