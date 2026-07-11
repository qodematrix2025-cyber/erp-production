import { useState, useEffect } from "react";
import axios from "axios";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";

const IssuedBooks = () => {
  const [issues, setIssues] = useState([]);

  const fetchIssuedBooks = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.get("http://localhost:5000/api/book-issues", {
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
    const confirmReturn = window.confirm(
      "Are you sure you want to return this book?",
    );

    if (!confirmReturn) return;

    try {
      const token = localStorage.getItem("token");

      await axios.put(
        `http://localhost:5000/api/book-issues/return/${issueId}`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      alert("✅ Book returned successfully!");

      fetchIssuedBooks();
    } catch (error) {
      console.log(error);
    }
  };

  const markFinePaid = async (issueId) => {
    try {
      const token = localStorage.getItem("token");

      await axios.put(
        `http://localhost:5000/api/book-issues/fine-paid/${issueId}`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      alert("Fine marked as paid");

      fetchIssuedBooks();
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
          <h1 className="text-2xl font-bold mb-6">Pending Books</h1>
          {issues.length === 0 ? (
            <div className="bg-white p-6 rounded shadow text-center">
              <h2 className="text-xl font-semibold text-gray-600">
                No Pending Books
              </h2>

              <p className="text-gray-500 mt-2">
                All issued books have been returned.
              </p>
            </div>
          ) : (
            issues.map((issue) => (
              <div key={issue._id} className="bg-white p-4 rounded shadow mb-3">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-xl font-bold text-blue-700">
                      {issue.bookId?.title}
                    </h3>

                    <p className="text-gray-600">
                      Student:
                      <span className="font-semibold ml-1">
                        {issue.studentId?.name}
                      </span>
                    </p>

                    <p className="text-gray-600">
                      Email:
                      <span className="font-semibold ml-1">
                        {issue.studentId?.email}
                      </span>
                    </p>
                  </div>

                  <span className="bg-yellow-100 text-yellow-700 px-3 py-1 rounded-full text-sm font-semibold">
                    Issued
                  </span>
                </div>

                <p>
                  Fine Amount:
                  <span className="font-semibold text-green-600 ml-1">
                    ₹{issue.fineAmount}
                  </span>
                </p>

                <p>
                  Fine Status:{" "}
                  {issue.fineAmount === 0 ? (
                    <span className="text-gray-600 font-bold">No Fine</span>
                  ) : issue.finePaid ? (
                    <span className="text-green-600 font-bold">Paid</span>
                  ) : (
                    <span className="text-red-600 font-bold">Pending</span>
                  )}
                </p>

                <p>
                  Due Date:{" "}
                  {issue.dueDate
                    ? new Date(issue.dueDate).toLocaleDateString("en-IN")
                    : "N/A"}
                </p>

                {issue.returnDate && (
                  <p>
                    Return Date:{" "}
                    {new Date(issue.returnDate).toLocaleDateString("en-IN")}
                  </p>
                )}

                {issue.overdue && (
                  <p className="text-red-500 font-bold">Overdue</p>
                )}

                <div className="mt-3 flex gap-2">
                  {issue.fineAmount > 0 && !issue.finePaid && (
                    <button
                      onClick={() => markFinePaid(issue._id)}
                      className="bg-blue-600 hover:bg-blue-700 transition text-white px-4 py-2 rounded-lg font-medium"
                    >
                      Mark Fine Paid
                    </button>
                  )}

                  {issue.status === "issued" && (
                    <button
                      onClick={() => handleReturnBook(issue._id)}
                      className="bg-green-600 hover:bg-green-700 transition text-white px-4 py-2 rounded-lg font-medium"
                    >
                      Return Book
                    </button>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default IssuedBooks;
