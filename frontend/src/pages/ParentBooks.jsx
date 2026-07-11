import { useEffect, useState } from "react";
import axios from "axios";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";

const ParentBooks = () => {
  const [books, setBooks] = useState([]);

  useEffect(() => {
    fetchBooks();
  }, []);

  const fetchBooks = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.get("http://localhost:5000/api/parents/books", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setBooks(res.data.books);
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div className="flex min-h-screen">
      <Sidebar />

      <div className="flex-1">
        <Navbar />

        <div className="p-6">
          <h1 className="text-3xl font-bold mb-6">Child Books</h1>

          <div className="bg-white rounded-lg shadow overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-100">
                  <th className="p-3 text-center">Book</th>
                  <th className="p-3 text-center">Issue Date</th>
                  <th className="p-3 text-center">Due Date</th>
                  <th className="p-3 text-center">Return Date</th>
                  <th className="p-3 text-center">Status</th>
                  <th className="p-3 text-center">Fine</th>
                </tr>
              </thead>

              <tbody>
                {books.map((item) => (
                  <tr key={item._id} className="border-b">
                    <td className="p-3 text-center">{item.bookId?.title}</td>

                    <td className="p-3 text-center">
                      {new Date(item.issueDate).toLocaleDateString("en-GB", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>

                    <td
                      className={`p-3 text-center ${
                        item.status === "issued" &&
                        new Date(item.dueDate) < new Date()
                          ? "text-red-600 font-semibold"
                          : ""
                      }`}
                    >
                      {item.dueDate
                        ? new Date(item.dueDate).toLocaleDateString("en-GB", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          })
                        : "-"}
                    </td>

                    <td className="p-3 text-center">
                      {item.returnDate
                        ? new Date(item.returnDate).toLocaleDateString(
                            "en-GB",
                            {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                            },
                          )
                        : "-"}
                    </td>

                    <td className="p-3 text-center">
                      <span
                        className={`px-4 py-1 rounded-full text-sm font-semibold ${
                          item.status === "returned"
                            ? "bg-green-100 text-green-700"
                            : "bg-yellow-100 text-yellow-700"
                        }`}
                      >
                        {item.status === "returned" ? "Returned" : "Issued"}
                      </span>
                    </td>

                    <td className="p-3 text-center">
                      {item.fineAmount > 0 ? (
                        <span className="text-red-600 font-semibold">
                          ₹{item.fineAmount}
                        </span>
                      ) : (
                        <span className="text-green-600 font-semibold">
                          No Fine
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {books.length === 0 && (
              <p className="text-center py-4">No books issued</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ParentBooks;
