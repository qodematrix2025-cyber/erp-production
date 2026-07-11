import { useEffect, useState } from "react";
import axios from "axios";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";

const MyIssuedBooks = () => {
  const [books, setBooks] = useState([]);

  const fetchBooks = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.get(
        "http://localhost:5000/api/book-issues/my-books",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      setBooks(res.data.issues);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchBooks();
  }, []);

  return (
    <div className="flex min-h-screen">
      <Sidebar />

      <div className="flex-1">
        <Navbar />

        <div className="p-6">
          <h1 className="text-2xl font-bold mb-6">My Issued Books</h1>

          <div className="bg-white rounded shadow overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-100">
                  <th className="p-3 text-center">Book</th>

                  <th className="p-3 text-center">Author</th>

                  <th className="p-3 text-center">ISBN</th>

                  <th className="p-3 text-center">Issue Date</th>

                  <th className="p-3 text-center">Due Date</th>

                  <th className="p-3 text-center">Return Date</th>

                  <th className="p-3 text-center">Fine</th>

                  <th className="p-3 text-center">Status</th>

                  <th className="p-3 text-center">Overdue</th>

                  <th className="p-3 text-center">Fine Paid</th>
                </tr>
              </thead>
              <tbody>
                {books.length > 0 ? (
                  books.map((item) => (
                    <tr
                      key={item._id}
                      className="border-b hover:bg-gray-50 transition duration-150"
                    >
                      <td className="font-semibold p-3 text-center">
                        {item.bookId?.title}
                      </td>

                      <td className="p-3 text-center">{item.bookId?.author}</td>

                      <td className="p-3 text-center">{item.bookId?.isbn}</td>

                      <td className="p-3 text-center">
                        {new Date(item.issueDate).toLocaleDateString("en-IN")}
                      </td>

                      <td className="p-3 text-center">
                        {item.dueDate
                          ? new Date(item.dueDate).toLocaleDateString("en-IN")
                          : "-"}
                      </td>

                      <td className="p-3 text-center">
                        {item.returnDate
                          ? new Date(item.returnDate).toLocaleDateString(
                              "en-IN",
                            )
                          : "-"}
                      </td>

                      <td className="p-3 text-center">
                        {item.fineAmount > 0 ? (
                          <span className="bg-red-100 text-red-700 px-3 py-1 rounded-full text-sm font-semibold">
                            ₹{item.fineAmount}
                          </span>
                        ) : (
                          <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm font-semibold">
                            ₹0
                          </span>
                        )}
                      </td>

                      <td className="p-3 text-center">
                        {item.status === "issued" ? (
                          <span className="bg-yellow-100 text-yellow-700 px-3 py-1 rounded-full text-sm font-semibold">
                            Issued
                          </span>
                        ) : (
                          <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm font-semibold">
                            Returned
                          </span>
                        )}
                      </td>

                      <td className="p-3 text-center">
                        {item.status === "issued" &&
                        new Date(item.dueDate) < new Date() ? (
                          <span className="bg-red-100 text-red-700 px-3 py-1 rounded-full text-sm font-semibold">
                            Yes
                          </span>
                        ) : (
                          <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm font-semibold">
                            No
                          </span>
                        )}
                      </td>

                      <td className="p-3 text-center">
                        {item.fineAmount === 0 ? (
                          <span className="bg-gray-100 text-gray-700 px-3 py-1 rounded-full text-sm font-semibold">
                            No Fine
                          </span>
                        ) : item.finePaid ? (
                          <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm font-semibold">
                            Paid
                          </span>
                        ) : (
                          <span className="bg-red-100 text-red-700 px-3 py-1 rounded-full text-sm font-semibold">
                            Pending
                          </span>
                        )}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="10" className="p-6 text-center text-gray-500">
                      No Books Issued
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default MyIssuedBooks;
