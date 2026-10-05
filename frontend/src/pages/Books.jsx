import { useState, useEffect } from "react";
import axios from "axios";
import {
  BookOpenText,
  Library,
  Package,
  PencilLine,
  PlusCircle,
  Search,
  Trash2,
} from "lucide-react";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";
import ModulePageHeader from "../components/layout/ModulePageHeader";

const Books = () => {
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [isbn, setIsbn] = useState("");
  const [quantity, setQuantity] = useState("");

  const [books, setBooks] = useState([]);
  const [editingBookId, setEditingBookId] = useState(null);
  const [search, setSearch] = useState("");

  const handleCreateBook = async () => {
    try {
      const token = sessionStorage.getItem("token");

      const response = await axios.post(
        "/api/books/create",
        {
          title,
          author,
          isbn,
          quantity,
        },

        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      console.log(response.data);

      fetchBooks();

      setTitle("");
      setAuthor("");
      setIsbn("");
      setQuantity("");
    } catch (error) {
      console.log(error);
    }
  };

  async function fetchBooks() {
    try {
      const token = sessionStorage.getItem("token");

      const response = await axios.get("/api/books", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setBooks(response.data.books);
    } catch (error) {
      console.log(error);
    }
  };

  const resetBookForm = () => {
    setEditingBookId(null);
    setTitle("");
    setAuthor("");
    setIsbn("");
    setQuantity("");
  };

  const handleEditBook = (book) => {
    setEditingBookId(book._id);

    setTitle(book.title);
    setAuthor(book.author);
    setIsbn(book.isbn);
    setQuantity(book.quantity);
  };

  const handleUpdateBook = async () => {
    try {
      const token = sessionStorage.getItem("token");

      await axios.put(
        `/api/books/${editingBookId}`,
        {
          title,
          author,
          isbn,
          quantity,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      fetchBooks();

      resetBookForm();
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchBooks();
  }, []);

  const handleDeleteBook = async (id) => {
    try {
      const token = sessionStorage.getItem("token");

      await axios.delete(`/api/books/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      fetchBooks();
    } catch (error) {
      console.log(error);
    }
  };

  const filteredBooks = books.filter((book) => {
    return (
      book.title.toLowerCase().includes(search.toLowerCase()) ||
      book.author.toLowerCase().includes(search.toLowerCase()) ||
      book.isbn.toLowerCase().includes(search.toLowerCase())
    );
  });

  const totalAvailableCopies = books.reduce(
    (sum, book) => sum + Number(book.availableCopies || 0),
    0,
  );

  return (
    <div className="flex min-h-screen bg-slate-100">
      <Sidebar />

      <div className="flex-1">
        <Navbar />

        <main className="bg-[linear-gradient(180deg,#f8fafc_0%,#f1f5f9_100%)] p-4 md:p-6 lg:p-8">
          <ModulePageHeader
            eyebrow="Library"
            title="Book Management"
            subtitle="Create, update, and maintain the school library inventory."
            icon={BookOpenText}
            badgeLabel="Inventory"
          />

          <section className="grid gap-6 xl:grid-cols-[minmax(0,420px)_minmax(0,1fr)]">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)] md:p-6">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white">
                  <BookOpenText size={18} />
                </div>

                <div>
                  <h2 className="text-lg font-semibold text-slate-900">
                    {editingBookId ? "Edit Book" : "Add New Book"}
                  </h2>
                  <p className="text-sm text-slate-500">
                    Update the catalog details without changing the workflow.
                  </p>
                </div>
              </div>

              <div className="mt-5 grid gap-4">
                <label className="grid gap-2 text-sm font-medium text-slate-700">
                  Title
                  <input
                    type="text"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 outline-none transition duration-200 focus:border-slate-300 focus:bg-white focus:ring-4 focus:ring-slate-200"
                    placeholder="Enter book title"
                  />
                </label>

                <label className="grid gap-2 text-sm font-medium text-slate-700">
                  Author
                  <input
                    type="text"
                    value={author}
                    onChange={(e) => setAuthor(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 outline-none transition duration-200 focus:border-slate-300 focus:bg-white focus:ring-4 focus:ring-slate-200"
                    placeholder="Enter author name"
                  />
                </label>

                <label className="grid gap-2 text-sm font-medium text-slate-700">
                  ISBN
                  <input
                    type="text"
                    value={isbn}
                    onChange={(e) => setIsbn(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 outline-none transition duration-200 focus:border-slate-300 focus:bg-white focus:ring-4 focus:ring-slate-200"
                    placeholder="Enter ISBN"
                  />
                </label>

                <label className="grid gap-2 text-sm font-medium text-slate-700">
                  Quantity
                  <input
                    type="number"
                    value={quantity}
                    onChange={(e) => setQuantity(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 outline-none transition duration-200 focus:border-slate-300 focus:bg-white focus:ring-4 focus:ring-slate-200"
                    placeholder="Enter quantity"
                  />
                </label>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={
                      editingBookId ? handleUpdateBook : handleCreateBook
                    }
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-[0_12px_24px_-14px_rgba(15,23,42,0.8)] transition duration-200 hover:-translate-y-0.5 hover:bg-slate-800"
                  >
                    <PlusCircle size={16} />
                    {editingBookId ? "Update Book" : "Create Book"}
                  </button>

                  {editingBookId ? (
                    <button
                      type="button"
                      onClick={resetBookForm}
                      className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:bg-slate-50"
                    >
                      Cancel
                    </button>
                  ) : null}
                </div>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)]">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">
                      Total Books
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
                      Available Copies
                    </p>
                    <h3 className="mt-2 text-2xl font-bold text-emerald-600">
                      {totalAvailableCopies}
                    </h3>
                  </div>

                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
                    <Package size={18} />
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)]">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">
                      Matching Results
                    </p>
                    <h3 className="mt-2 text-2xl font-bold text-sky-600">
                      {filteredBooks.length}
                    </h3>
                  </div>

                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
                    <Search size={18} />
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)]">
            <div className="flex flex-col gap-3 border-b border-slate-200 px-4 py-4 md:flex-row md:items-center md:justify-between md:px-5">
              <div>
                <h2 className="text-lg font-semibold text-slate-900">
                  Catalog
                </h2>
                <p className="text-sm text-slate-500">
                  Search and manage the library collection.
                </p>
              </div>

              <div className="relative w-full md:max-w-sm">
                <Search
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  size={16}
                />
                <input
                  type="text"
                  placeholder="Search by title, author or ISBN"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-sm text-slate-700 outline-none transition duration-200 focus:border-slate-300 focus:bg-white focus:ring-4 focus:ring-slate-200"
                />
              </div>
            </div>

            {filteredBooks.length > 0 ? (
              <div className="overflow-x-auto">
                <table className="min-w-full text-left text-sm">
                  <thead className="bg-slate-50 text-slate-600">
                    <tr>
                      <th className="px-4 py-3 font-semibold">Book</th>
                      <th className="px-4 py-3 font-semibold">Author</th>
                      <th className="px-4 py-3 font-semibold">ISBN</th>
                      <th className="px-4 py-3 font-semibold">Quantity</th>
                      <th className="px-4 py-3 font-semibold">
                        Available Copies
                      </th>
                      <th className="px-4 py-3 font-semibold">Actions</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-200 bg-white">
                    {filteredBooks.map((book) => (
                      <tr
                        key={book._id}
                        className="transition duration-200 hover:bg-slate-50/80"
                      >
                        <td className="px-4 py-3 font-semibold text-slate-800">
                          {book.title}
                        </td>

                        <td className="px-4 py-3 text-slate-600">
                          {book.author}
                        </td>

                        <td className="px-4 py-3 text-slate-600">
                          {book.isbn}
                        </td>

                        <td className="px-4 py-3 text-slate-600">
                          {book.quantity}
                        </td>

                        <td className="px-4 py-3">
                          <span className="inline-flex items-center rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                            {book.availableCopies}
                          </span>
                        </td>

                        <td className="px-4 py-3">
                          <div className="flex flex-wrap gap-2">
                            <button
                              onClick={() => handleEditBook(book)}
                              className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-3 py-2 text-xs font-semibold text-white transition duration-200 hover:-translate-y-0.5 hover:bg-amber-600"
                            >
                              <PencilLine size={14} />
                              Edit
                            </button>

                            <button
                              onClick={() => handleDeleteBook(book._id)}
                              className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-3 py-2 text-xs font-semibold text-white transition duration-200 hover:-translate-y-0.5 hover:bg-rose-700"
                            >
                              <Trash2 size={14} />
                              Delete
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="px-4 py-10 text-center">
                <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
                  <BookOpenText size={18} />
                </div>
                <h3 className="mt-4 text-lg font-semibold text-slate-700">
                  No books found
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Try another catalog search term.
                </p>
              </div>
            )}
          </section>
        </main>
      </div>
    </div>
  );
};

export default Books;
