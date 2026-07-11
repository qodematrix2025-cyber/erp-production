import { useEffect, useState } from "react";
import axios from "axios";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";

const Fees = () => {
  const [fees, setFees] = useState([]);

  const [classes, setClasses] = useState([]);

  const [classId, setClassId] = useState("");

  const [amount, setAmount] = useState("");

  const [status, setStatus] = useState("unpaid");

  const [dueDate, setDueDate] = useState("");

  const [month, setMonth] = useState("");
  const [year, setYear] = useState(new Date().getFullYear());

  const months = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];

  const years = [];

  for (let i = 2025; i <= 2035; i++) {
    years.push(i);
  }

  const fetchClasses = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.get("http://localhost:5000/api/classes/classes", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setClasses(res.data);
    } catch (error) {
      console.log(error);
    }
  };

  const fetchFees = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.get("http://localhost:5000/api/fees", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setFees(res.data.fees);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchClasses();
    fetchFees();
  }, []);

  const totalRecords = fees.length;

  const totalCollected = fees
    .filter((fee) => fee.status === "paid")
    .reduce((sum, fee) => sum + fee.amount, 0);

  const pendingFees = fees
    .filter((fee) => fee.status === "unpaid")
    .reduce((sum, fee) => sum + fee.amount, 0);

  const paidStudents = new Set(
    fees
      .filter((fee) => fee.status === "paid")
      .map((fee) => fee.studentId?._id),
  ).size;

  const handleAddFee = async () => {
    try {
      const token = localStorage.getItem("token");

      const feeMonth = `${month} ${year}`;

      const res = await axios.post(
        "http://localhost:5000/api/fees/add",
        {
          classId,
          feeMonth,
          amount,
          dueDate,
          status,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      alert(res.data.message);

      fetchFees();

      setClassId("");

      setMonth("");
      setYear(new Date().getFullYear());

      setAmount("");
      setDueDate("");
      setStatus("unpaid");
    } catch (error) {
      alert(error.response?.data?.message);
    }
  };

  const handleMarkPaid = async (feeId) => {
    try {
      const token = localStorage.getItem("token");

      await axios.put(
        `http://localhost:5000/api/fees/${feeId}/status`,
        {
          status: "paid",
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      fetchFees();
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
          <h1 className="text-3xl font-bold mb-6">Fees Management</h1>

          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
            <div className="bg-white shadow rounded-lg p-5">
              <h2 className="text-gray-500">Total Fee Records</h2>

              <p className="text-4xl font-bold text-indigo-600">
                {totalRecords}
              </p>
            </div>

            <div className="bg-white shadow rounded-lg p-5">
              <h2 className="text-gray-500">Total Collected</h2>

              <p className="text-4xl font-bold text-green-600">
                ₹{totalCollected}
              </p>
            </div>

            <div className="bg-white shadow rounded-lg p-5">
              <h2 className="text-gray-500">Pending Fees</h2>

              <p className="text-4xl font-bold text-red-600">₹{pendingFees}</p>
            </div>

            <div className="bg-white shadow rounded-lg p-5">
              <h2 className="text-gray-500">Paid Fee Records</h2>

              <p className="text-4xl font-bold text-blue-600">{paidStudents}</p>
            </div>
          </div>

          {/* Add Fee Form */}
          <div className="bg-white rounded-lg shadow p-6 mb-6">
            <h2 className="text-2xl font-semibold mb-4">Add Student Fee</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {/* Class */}
              <div>
                <label className="block text-sm font-medium mb-2">Class</label>

                <select
                  value={classId}
                  onChange={(e) => {
                    setClassId(e.target.value);
                  }}
                  className="border rounded-lg p-3"
                >
                  <option value="">Select Class</option>

                  {classes.map((cls) => (
                    <option key={cls._id} value={cls._id}>
                      {cls.className} - {cls.section}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold mb-2">Fee Month</label>

                  <select
                    value={month}
                    onChange={(e) => setMonth(e.target.value)}
                    className="border rounded-lg p-3 w-full"
                  >
                    <option value="">Select Month</option>

                    {months.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block font-semibold mb-2">Year</label>

                  <select
                    value={year}
                    onChange={(e) => setYear(e.target.value)}
                    className="border rounded-lg p-3 w-full"
                  >
                    {years.map((y) => (
                      <option key={y} value={y}>
                        {y}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Amount */}
              <div>
                <label className="block text-sm font-medium mb-2">
                  Fee Amount (₹)
                </label>

                <input
                  type="number"
                  placeholder="Enter fee amount"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="border rounded-lg p-3"
                />
              </div>

              {/* Due Date */}
              <div>
                <label className="block text-sm font-medium mb-2">
                  Due Date
                </label>

                <input
                  type="date"
                  value={dueDate}
                  onChange={(e) => setDueDate(e.target.value)}
                  className="border rounded-lg p-3"
                />
              </div>

              {/* Status */}
              <div>
                <label className="block text-sm font-medium mb-2">
                  Payment Status
                </label>

                <select
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="border rounded-lg p-3"
                >
                  <option value="unpaid">Unpaid</option>
                  <option value="paid">Paid</option>
                </select>
              </div>
            </div>

            <button
              onClick={handleAddFee}
              className="mt-6 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-lg"
            >
              Generate Fees
            </button>
          </div>

          {/* Fees Table */}
          <div className="mt-8 bg-white rounded-lg shadow overflow-x-auto">
            <h2 className="text-2xl font-bold p-6">Fee Records</h2>

            <table className="w-full">
              <thead>
                <tr className="bg-gray-100">
                  <th className="p-3 text-center">Student</th>

                  <th className="p-3 text-center">Class</th>

                  <th className="p-3 text-center">Fee Month</th>

                  <th className="p-3 text-center">Amount</th>

                  <th className="p-3 text-center">Due Date</th>

                  <th className="p-3 text-center">Status</th>

                  <th className="p-3 text-center">Payment Date</th>

                  <th className="p-3 text-center">Action</th>
                </tr>
              </thead>

              <tbody>
                {fees.map((fee) => (
                  <tr key={fee._id} className="border-b">
                    <td className="p-3 text-center">{fee.studentId?.name}</td>

                    <td className="p-3 text-center">
                      {fee.classId?.className} - {fee.classId?.section}
                    </td>

                    <td className="p-3 text-center">{fee.feeMonth}</td>

                    <td className="p-3 text-center font-semibold">
                      ₹{fee.amount}
                    </td>

                    <td className="p-3 text-center">
                      {new Date(fee.dueDate).toLocaleDateString("en-GB", {
                        day: "2-digit",
                        month: "short",
                        year: "numeric",
                      })}
                    </td>

                    <td className="p-3 text-center">
                      <span
                        className={`px-4 py-1 rounded-full font-semibold ${
                          fee.status === "paid"
                            ? "bg-green-100 text-green-700"
                            : "bg-yellow-100 text-yellow-700"
                        }`}
                      >
                        {fee.status === "paid" ? "Paid" : "Unpaid"}
                      </span>
                    </td>

                    <td className="p-3 text-center">
                      {fee.paymentDate
                        ? new Date(fee.paymentDate).toLocaleDateString(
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
                      {fee.status === "unpaid" ? (
                        <button
                          onClick={() => handleMarkPaid(fee._id)}
                          className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded"
                        >
                          Receive Payment
                        </button>
                      ) : (
                        <span className="text-green-600 font-semibold">
                          ✓ Payment Received
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Fees;
