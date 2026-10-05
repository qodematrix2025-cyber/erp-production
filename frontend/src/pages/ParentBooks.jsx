import { useEffect, useState } from "react";
import axios from "axios";
import { Book, BookOpenText, CheckCircle2 } from "lucide-react";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";
import ModulePageHeader from "../components/layout/ModulePageHeader";

const ParentBooks = () => {
  const [books, setBooks] = useState([]);

  async function fetchBooks() {
    try {
      const token = sessionStorage.getItem("token");
      const res = await axios.get("/api/parents/books", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setBooks(res.data.books);
    } catch (error) {
      console.log(error);
    }
  };

  

useEffect(() => {
    fetchBooks();
  }, []);

  return (
    <div className="flex min-h-screen bg-slate-100">
      <Sidebar />
      <div className="flex-1">
        <Navbar />
        <main className="bg-[linear-gradient(180deg,#f8fafc_0%,#f1f5f9_100%)] p-4 md:p-6 lg:p-8">
          <ModulePageHeader
            eyebrow="Library"
            title="Child Books"
            subtitle="Track books issued to your child, due dates, and fines."
            icon={BookOpenText}
            badgeLabel="Library list"
            badgeIcon={Book}
          />

          <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)]">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Issued Books</p>
                <h2 className="mt-2 text-xl font-semibold text-slate-900">{books.length} active records</h2>
              </div>
              <span className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-700">
                <CheckCircle2 size={16} />
                {books.filter((item) => item.status === "returned").length} Returned
              </span>
            </div>
          </section>

          <section className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)]">
            <div className="border-b border-slate-200 px-4 py-4 md:px-5">
              <h2 className="text-lg font-semibold text-slate-900">Book Details</h2>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Book</th>
                    <th className="px-4 py-3 font-semibold">Issue Date</th>
                    <th className="px-4 py-3 font-semibold">Due Date</th>
                    <th className="px-4 py-3 font-semibold">Return Date</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                    <th className="px-4 py-3 font-semibold">Fine</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white">
                  {books.map((item) => (
                    <tr key={item._id} className="transition duration-200 hover:bg-slate-50/80">
                      <td className="px-4 py-3 text-slate-700">{item.bookId?.title}</td>

                      <td className="px-4 py-3 text-slate-600">{new Date(item.issueDate).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}</td>

                      <td className={`px-4 py-3 ${item.status === "issued" && new Date(item.dueDate) < new Date() ? "text-rose-600 font-semibold" : ""}`}>{item.dueDate ? new Date(item.dueDate).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) : "-"}</td>

                      <td className="px-4 py-3">{item.returnDate ? new Date(item.returnDate).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" }) : "-"}</td>

                      <td className="px-4 py-3">
                        <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${item.status === "returned" ? "bg-emerald-50 text-emerald-700" : "bg-yellow-50 text-yellow-700"}`}>
                          {item.status === "returned" ? "Returned" : "Issued"}
                        </span>
                      </td>

                     <td className="px-4 py-3 text-slate-700">
  {item.currentFine > 0 ? `?${item.currentFine}` : "No Fine"}
</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {books.length === 0 && <div className="p-6 text-center text-slate-500">No books issued</div>}
          </section>
        </main>
      </div>
    </div>
  );
};

export default ParentBooks;
