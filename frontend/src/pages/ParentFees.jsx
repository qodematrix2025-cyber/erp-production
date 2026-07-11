import { useEffect, useState } from "react";
import axios from "axios";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";

const ParentFees = () => {
  const [fees, setFees] = useState([]);
  const [totalFees, setTotalFees] = useState(0);
  const [paidFees, setPaidFees] = useState(0);
  const [pendingFees, setPendingFees] = useState(0);
  const [paymentStatus, setPaymentStatus] = useState("");

  const fetchFees = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.get("http://localhost:5000/api/parents/fees", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setFees(res.data.fees);

      setTotalFees(res.data.totalFees);
      setPaidFees(res.data.paidFees);
      setPendingFees(res.data.pendingFees);
      setPaymentStatus(res.data.paymentStatus);
    } catch (error) {
      console.log(error);
    }
  };

  const handlePayFees = async (feeId) => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.put(
        `http://localhost:5000/api/fees/parent/pay/${feeId}`,
        {},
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

  useEffect(() => {
    fetchFees();
  }, []);

  return (
    <div className="flex min-h-screen">
      <Sidebar />

      <div className="flex-1">
        <Navbar />

        <div className="p-6">
          <h1 className="text-3xl font-bold mb-6">Child Fees</h1>

          {/* Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <div className="bg-white p-5 rounded-lg shadow">
              <h3 className="text-gray-500">Total Fees</h3>
              <p className="text-3xl font-bold">₹{totalFees}</p>
            </div>

            <div className="bg-white p-5 rounded-lg shadow">
              <h3 className="text-gray-500">Paid Fees</h3>
              <p className="text-3xl font-bold text-green-600">₹{paidFees}</p>
            </div>

            <div className="bg-white p-5 rounded-lg shadow">
              <h3 className="text-gray-500">Pending Fees</h3>
              <p className="text-3xl font-bold text-red-600">₹{pendingFees}</p>
            </div>

            <div className="bg-white p-5 rounded-lg shadow">
              <h3 className="text-gray-500">Payment Status</h3>

              <p
                className={`text-2xl font-bold mt-2 ${
                  paymentStatus === "Fully Paid"
                    ? "text-green-600"
                    : paymentStatus === "Partially Paid"
                      ? "text-yellow-600"
                      : "text-red-600"
                }`}
              >
                {paymentStatus}
              </p>
            </div>
          </div>

          {/* Table */}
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
                  <tr key={item._id} className="border-b hover:bg-gray-50">
                    {/* Fee Month */}
                    <td className="p-3 text-center">
                      {item.feeMonth} {item.feeYear}
                    </td>

                    {/* Amount */}
                    <td className="p-3 text-center">₹{item.amount}</td>

                    {/* Due Date */}
                    <td className="p-3 text-center">
                      {new Date(item.dueDate).toLocaleDateString("en-GB", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>

                    {/* Status */}
                    <td className="p-3 text-center">
                      <span
                        className={`px-4 py-1 rounded-full font-semibold ${
                          item.status === "paid"
                            ? "bg-green-100 text-green-700"
                            : "bg-yellow-100 text-yellow-700"
                        }`}
                      >
                        {item.status === "paid" ? "Paid" : "Unpaid"}
                      </span>
                    </td>

                    {/* Payment Date */}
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
              <p className="text-center py-4">No fees records found</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ParentFees;
