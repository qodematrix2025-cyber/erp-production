import { useEffect, useState } from "react";
import axios from "axios";
import { Bookmark, CalendarDays, ShieldCheck } from "lucide-react";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";
import ModulePageHeader from "../components/layout/ModulePageHeader";

const MyIssuedBooks = () => {
  const [books, setBooks] = useState([]);

  const fetchBooks = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.get("/api/book-issues/my-books", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setBooks(res.data.issues);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchBooks();
  }, []);

  const totalBooks = books.length;
  const overdueBooks = books.filter(
    (item) => item.status === "issued" && item.dueDate && new Date(item.dueDate) < new Date(),
  ).length;
  const unpaidFineBooks = books.filter((item) => item.fineAmount > 0 && !item.finePaid).length;

  return (
    <div className="flex min-h-screen bg-slate-100">
      <Sidebar />

      <div className="flex-1">
        <Navbar />

        <main className="bg-[linear-gradient(180deg,#f8fafc_0%,#f1f5f9_100%)] p-4 md:p-6 lg:p-8">
          <ModulePageHeader
            eyebrow="Library"
            title="My Issued Books"
            subtitle="Track your issued titles, due dates, return status, and fines in one view."
            icon={Bookmark}
            badgeLabel="Student ledger"
            badgeIcon={ShieldCheck}
          />

          <section className="grid gap-6 xl:grid-cols-3 mt-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)]">
              <div className="flex items-center gap-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-900 text-white">
                  <Bookmark size={20} />
                </div>
                <div>
                  <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Total Books</p>
                  <p className="mt-2 text-3xl font-semibold text-slate-900">{totalBooks}</p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)]">
              <div className="flex items-center gap-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-900 text-white">
                  <CalendarDays size={20} />
                </div>
                <div>
                  <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Overdue</p>
                  <p className="mt-2 text-3xl font-semibold text-amber-600">{overdueBooks}</p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)]">
              <div className="flex items-center gap-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-900 text-white">
                  <ShieldCheck size={20} />
                </div>
                <div>
                  <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Unpaid Fines</p>
                  <p className="mt-2 text-3xl font-semibold text-rose-600">{unpaidFineBooks}</p>
                </div>
              </div>
            </div>
          </section>

          <section className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)]">
            <div className="border-b border-slate-200 px-4 py-4 md:px-5">
              <h2 className="text-lg font-semibold text-slate-900">Issued Book Details</h2>
              <p className="mt-1 text-sm text-slate-500">Review your issued books and check return or fine status.</p>
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Book</th>
                    <th className="px-4 py-3 font-semibold">Author</th>
                    <th className="px-4 py-3 font-semibold">ISBN</th>
                    <th className="px-4 py-3 font-semibold">Issue Date</th>
                    <th className="px-4 py-3 font-semibold">Due Date</th>
                    <th className="px-4 py-3 font-semibold">Return Date</th>
                    <th className="px-4 py-3 font-semibold">Fine</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                    <th className="px-4 py-3 font-semibold">Overdue</th>
                    <th className="px-4 py-3 font-semibold">Fine Paid</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white">
                  {books.length > 0 ? (
                    books.map((item) => (
                      <tr key={item._id} className="transition duration-200 hover:bg-slate-50/90">
                        <td className="px-4 py-3 font-semibold text-slate-900">{item.bookId?.title}</td>
                        <td className="px-4 py-3 text-slate-600">{item.bookId?.author}</td>
                        <td className="px-4 py-3 text-slate-600">{item.bookId?.isbn}</td>
                        <td className="px-4 py-3 text-slate-600">{new Date(item.issueDate).toLocaleDateString("en-IN")}</td>
                        <td className="px-4 py-3 text-slate-600">{item.dueDate ? new Date(item.dueDate).toLocaleDateString("en-IN") : "-"}</td>

                        <td className="px-4 py-3 text-slate-600">{item.returnDate ? new Date(item.returnDate).toLocaleDateString("en-IN") : "-"}</td>

   <td className="px-4 py-3">
  <span
    className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
      item.currentFine > 0
        ? "bg-rose-50 text-rose-700"
        : "bg-emerald-50 text-emerald-700"
    }`}
  >
    ?{item.currentFine}
  </span>
</td>

                        <td className="px-4 py-3">
                          {item.status === "issued" ? (
                            <span className="inline-flex rounded-full bg-yellow-50 px-3 py-1 text-xs font-semibold text-yellow-700">Issued</span>
                          ) : (
                            <span className="inline-flex rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">Returned</span>
                          )}
                        </td>

                        <td className="px-4 py-3">
                          {item.status === "issued" && item.dueDate && new Date(item.dueDate) < new Date() ? (
                            <span className="inline-flex rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700">Yes</span>
                          ) : (
                            <span className="inline-flex rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">No</span>
                          )}
                        </td>
                    <td className="px-4 py-3">
  {item.status === "issued" ? (
    <span className="inline-flex rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
      Pending Return
    </span>
  ) : item.fineAmount === 0 ? (
    <span className="inline-flex rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
      No Fine
    </span>
  ) : item.finePaid ? (
    <span className="inline-flex rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
      Paid
    </span>
  ) : (
    <span className="inline-flex rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700">
      Pending
    </span>
  )}
</td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="10" className="px-4 py-10 text-center text-slate-500">
                        No books issued.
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

export default MyIssuedBooks;
