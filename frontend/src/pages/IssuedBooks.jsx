import {useState, useEffect} from "react";
import axios from "axios";
import { useNotification } from "../components/layout/NotificationProvider";
import { BookOpenText, CheckCircle2, ShieldCheck, Wallet } from "lucide-react";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";
import ModulePageHeader from "../components/layout/ModulePageHeader";

const IssuedBooks = () => {
  const [issues, setIssues] = useState([]);
  const { showToast, confirmAction } = useNotification();

  async function fetchIssuedBooks() {
    try {
      const token = sessionStorage.getItem("token");

      const res = await axios.get("/api/book-issues", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setIssues(res.data.issues);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchIssuedBooks();
  }, []);

  const handleReturnBook = async (issueId) => {
    const confirmed = await confirmAction("Confirm action", "Are you sure you want to return this book?");
    if (!confirmed) return;

    try {
      const token = sessionStorage.getItem("token");

      await axios.put(
        `/api/book-issues/return/${issueId}`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      fetchIssuedBooks();
    } catch (error) {
      console.log(error);
    }
  };

  const issuedCount = issues.filter(
    (issue) => issue.status === "issued",
  ).length;
  const overdueCount = issues.filter((issue) => issue.overdue).length;
  const unpaidFineCount = issues.filter(
    (issue) => issue.fineAmount > 0 && !issue.finePaid,
  ).length;

  return (
    <div className="flex min-h-screen bg-slate-100">
      <Sidebar />

      <div className="flex-1">
        <Navbar />

        <main className="bg-[linear-gradient(180deg,#f8fafc_0%,#f1f5f9_100%)] p-4 md:p-6 lg:p-8">
          <ModulePageHeader
            eyebrow="Library"
            title="Issued Books"
            subtitle="Track all books currently issued to students and process returns."
            icon={BookOpenText}
            badgeLabel="Book ledger"
            badgeIcon={ShieldCheck}
          />

          <section className="grid gap-6 xl:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)]">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white">
                  <BookOpenText size={18} />
                </div>
                <div>
                  <p className="text-xs uppercase tracking-[0.24em] text-slate-400">
                    Issued
                  </p>
                  <p className="mt-2 text-3xl font-semibold text-slate-900">
                    {issuedCount}
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)]">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white">
                  <CheckCircle2 size={18} />
                </div>
                <div>
                  <p className="text-xs uppercase tracking-[0.24em] text-slate-400">
                    Overdue
                  </p>
                  <p className="mt-2 text-3xl font-semibold text-amber-600">
                    {overdueCount}
                  </p>
                </div>
              </div>
            </div>
          </section>

          <section className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)]">
            <div className="border-b border-slate-200 px-4 py-4 md:px-5">
              <h2 className="text-lg font-semibold text-slate-900">
                Currently Issued Books
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Active book issues awaiting return.
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Book</th>
                    <th className="px-4 py-3 font-semibold">Student</th>

                    <th className="px-4 py-3 font-semibold">Issue Date</th>
                    <th className="px-4 py-3 font-semibold">Due Date</th>

                    <th className="px-4 py-3 font-semibold">Status</th>
                    <th className="px-4 py-3 font-semibold">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white">
                  {issues.length > 0 ? (
                    issues.map((issue) => {
                      const isOverdue =
                        issue.status === "issued" &&
                        issue.dueDate &&
                        new Date(issue.dueDate) < new Date();

                      return (
                        <tr
                          key={issue._id}
                          className="transition duration-200 hover:bg-slate-50/80"
                        >
                          {/* Book */}
                          <td className="px-4 py-3 font-medium text-slate-800">
                            {issue.bookId?.title}
                          </td>

                          {/* Student */}
                          <td className="px-4 py-3 text-slate-600">
                            <div className="font-semibold">
                              {issue.studentId?.name}
                            </div>
                            <div className="text-xs text-slate-500">
                              {issue.studentId?.email}
                            </div>
                          </td>

                          {/* Issue Date */}
                          <td className="px-4 py-3 text-slate-600">
                            {issue.issueDate
                              ? new Date(issue.issueDate).toLocaleDateString(
                                  "en-IN",
                                )
                              : "-"}
                          </td>

                          {/* Due Date */}
                          <td className="px-4 py-3 text-slate-600">
                            {issue.dueDate
                              ? new Date(issue.dueDate).toLocaleDateString(
                                  "en-IN",
                                )
                              : "-"}
                          </td>

                          {/* Status */}
                          <td className="px-4 py-3">
                            {isOverdue ? (
                              <span className="inline-flex rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700">
                                Overdue
                              </span>
                            ) : (
                              <span className="inline-flex rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
                                Issued
                              </span>
                            )}
                          </td>

                          {/* Action */}
                          <td className="px-4 py-3">
                            <button
                              onClick={() => handleReturnBook(issue._id)}
                              className={`inline-flex items-center gap-2 rounded-xl px-3 py-2 text-xs font-semibold text-white transition duration-200 ${
                                issue.overdue
                                  ? "bg-rose-600 hover:bg-rose-700"
                                  : "bg-emerald-600 hover:bg-emerald-700"
                              }`}
                            >
                              <CheckCircle2 size={14} />
                              Return Book
                            </button>
                          </td>
                        </tr>
                      );
                    })
                  ) : (
                    <tr>
                      <td
                        colSpan="6"
                        className="px-4 py-10 text-center text-slate-500"
                      >
                        No issued books found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
};

export default IssuedBooks;
