import { useEffect, useState } from "react";
import axios from "axios";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";

const StudentFees = () => {
  const [fees, setFees] = useState([]);

  const [summary, setSummary] = useState({
    totalFees: 0,
    paidFees: 0,
    pendingFees: 0,
    paymentStatus: "",
  });

  useEffect(() => {
    fetchFees();
  }, []);

  const fetchFees = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.get("http://localhost:5000/api/fees/my-fees", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setFees(res.data.fees);

      setSummary({
        totalFees: res.data.totalFees,
        paidFees: res.data.paidFees,
        pendingFees: res.data.pendingFees,
        paymentStatus: res.data.paymentStatus,
      });
    } catch (error) {
      console.log(error);
    }
  };

  const handlePayFees = async (feeId) => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.put(
         `http://localhost:5000/api/fees/pay/${feeId}`,
        {
          status: "paid",
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      alert(res.data.message);

      fetchFees();
    } catch (error) {
      alert(error.response?.data?.message);
    }
  };

  return (
    <div className="flex min-h-screen">
      <Sidebar />

      <div className="flex-1">
        <Navbar />

        <div className="p-6">
          <h1 className="text-3xl font-bold mb-6">My Fees</h1>

          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div className="bg-white rounded-lg shadow p-5">
              <h3 className="text-gray-500 text-lg">Total Fees</h3>

              <p className="text-4xl font-bold text-blue-600 mt-2">
                ₹{summary.totalFees}
              </p>
            </div>

            <div className="bg-white rounded-lg shadow p-5">
              <h3 className="text-gray-500 text-lg">Paid</h3>

              <p className="text-4xl font-bold text-green-600 mt-2">
                ₹{summary.paidFees}
              </p>
            </div>

            <div className="bg-white rounded-lg shadow p-5">
              <h3 className="text-gray-500 text-lg">Pending</h3>

              <p className="text-4xl font-bold text-red-600 mt-2">
                ₹{summary.pendingFees}
              </p>
            </div>

            <div className="bg-white rounded-lg shadow p-5">
              <h3 className="text-gray-500 text-lg">Payment Status</h3>

              <p
                className={`text-2xl font-bold mt-2 ${
                  summary.paymentStatus === "Fully Paid"
                    ? "text-green-600"
                    : summary.paymentStatus === "Partially Paid"
                      ? "text-yellow-600"
                      : "text-red-600"
                }`}
              >
                {summary.paymentStatus}
              </p>
            </div>
          </div>

          {/* Fees Table */}
          <div className="bg-white rounded-lg shadow overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-gray-100">
                  <th className="p-3 text-center">Fee Month</th>

                  <th className="p-3 text-center">Amount</th>

                  <th className="p-3 text-center">Due Date</th>

                  <th className="p-3 text-center">Status</th>

                  <th className="p-3 text-center">Payment Date</th>

                  <th className="p-3 text-center">Action</th>
                </tr>
              </thead>

              <tbody>
                {fees.map((item) => (
                  <tr key={item._id} className="border-b">
                    <td className="p-3 text-center">{item.feeMonth}</td>

                    <td className="p-3 text-center font-semibold">
                      ₹{item.amount}
                    </td>

                    <td
                      className={`p-3 text-center ${
                        item.status === "unpaid" &&
                        new Date(item.dueDate) < new Date()
                          ? "text-red-600 font-semibold"
                          : ""
                      }`}
                    >
                      {new Date(item.dueDate).toLocaleDateString("en-GB", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>

                    <td className="p-3 text-center">
                      <span
                        className={`px-4 py-1 rounded-full font-semibold ${
                          item.status === "paid"
                            ? "bg-green-100 text-green-700"
                            : new Date(item.dueDate) < new Date()
                              ? "bg-red-100 text-red-700"
                              : "bg-yellow-100 text-yellow-700"
                        }`}
                      >
                        {item.status === "paid"
                          ? "Paid"
                          : new Date(item.dueDate) < new Date()
                            ? "Overdue"
                            : "Unpaid"}
                      </span>
                    </td>

                    <td className="p-3 text-center">
                      {item.paymentDate
                        ? new Date(item.paymentDate).toLocaleDateString(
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
                      {item.status === "unpaid" ? (
                        <button
                          onClick={() => handlePayFees(item._id)}
                          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded"
                        >
                          Pay Fees
                        </button>
                      ) : (
                        <span className="text-green-600 font-semibold">
                          ✓ Paid
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {fees.length === 0 && (
              <p className="text-center py-5 text-gray-500">
                No fee records found.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentFees;
