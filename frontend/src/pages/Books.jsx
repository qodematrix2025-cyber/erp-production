import { useState, useEffect } from "react";
import axios from "axios";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";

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
      const token = localStorage.getItem("token");

      const response = await axios.post(
        "http://localhost:5000/api/books/create",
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

  const fetchBooks = async () => {
    try {
      const token = localStorage.getItem("token");

      const response = await axios.get("http://localhost:5000/api/books", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setBooks(response.data.books);
    } catch (error) {
      console.log(error);
    }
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
      const token = localStorage.getItem("token");

      await axios.put(
        `http://localhost:5000/api/books/${editingBookId}`,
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

      setEditingBookId(null);
      setTitle("");
      setAuthor("");
      setIsbn("");
      setQuantity("");
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchBooks();
  }, []);

  const handleDeleteBook = async (id) => {
    try {
      const token = localStorage.getItem("token");

      await axios.delete(`http://localhost:5000/api/books/${id}`, {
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

  return (
    <div className="flex min-h-screen">
      <Sidebar />

      <div className="flex-1">
        <Navbar />

        <div className="p-6">
          <h1 className="text-2xl font-bold mb-6">Book Management</h1>

          <form className="bg-white p-6 rounded-lg shadow">
            <div className="mb-4">
              <label>Title</label>

              <input
                type="text"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="w-full border p-2 rounded"
              />
            </div>

            <div className="mb-4">
              <label>Author</label>

              <input
                type="text"
                value={author}
                onChange={(e) => setAuthor(e.target.value)}
                className="w-full border p-2 rounded"
              />
            </div>

            <div className="mb-4">
              <label>ISBN</label>

              <input
                type="text"
                value={isbn}
                onChange={(e) => setIsbn(e.target.value)}
                className="w-full border p-2 rounded"
              />
            </div>

            <div className="mb-4">
              <label>Quantity</label>

              <input
                type="number"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="w-full border p-2 rounded"
              />
            </div>

            <button
              type="button"
              onClick={editingBookId ? handleUpdateBook : handleCreateBook}
              className="bg-indigo-600 text-white px-4 py-2 rounded"
            >
              {editingBookId ? "Update Book" : "Create Book"}
            </button>
          </form>

          <div className="mt-6">
            <h2 className="text-xl font-bold mb-4">All Books</h2>

            <input
              type="text"
              placeholder="Search by Title, Author or ISBN..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full border rounded-lg p-3 mb-4"
            />

            {filteredBooks.length > 0 ? (
              filteredBooks.map((book) => (
                <div
                  key={book._id}
                  className="bg-white p-4 rounded shadow mb-3"
                >
                  <h3 className="font-bold">{book.title}</h3>

                  <p>Author: {book.author}</p>

                  <p>ISBN: {book.isbn}</p>

                  <p>Quantity: {book.quantity}</p>

                  <p>Available Copies: {book.availableCopies}</p>

                  <button
                    onClick={() => handleEditBook(book)}
                    className="bg-yellow-500 text-white px-3 py-1 rounded mt-2"
                  >
                    Edit
                  </button>

                  <button
                    onClick={() => handleDeleteBook(book._id)}
                    className="bg-red-500 text-white px-3 py-1 rounded mt-2 ml-2"
                  >
                    Delete
                  </button>
                </div>
              ))
            ) : (
              <div className="bg-white p-6 rounded shadow text-center text-gray-500">
                No books found
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Books;
