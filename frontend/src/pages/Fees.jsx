import {useEffect, useState} from "react";
import { useNotification } from "../components/layout/NotificationProvider";
import axios from "axios";
import { BarChart3, BookOpen, CreditCard, DollarSign, Wallet } from "lucide-react";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";
import ModulePageHeader from "../components/layout/ModulePageHeader";

const Fees = () => {
  const [fees, setFees] = useState([]);
  const { showToast, confirmAction } = useNotification();
  const [classes, setClasses] = useState([]);
  const [classId, setClassId] = useState("");
  const [status, setStatus] = useState("unpaid");
  const [dueDate, setDueDate] = useState("");
  const [month, setMonth] = useState("");
  const [year, setYear] = useState(new Date().getFullYear());
  const [loading, setLoading] = useState(false);
  const [loadingFees, setLoadingFees] = useState(false);
  const selectedClass = classes.find((item) => item._id === classId);
  const selectedClassMonths = Number(selectedClass?.feeMonths || 10);
  const calculatedAmount = (
    (Number(selectedClass?.annualFee || 0) +
      Number(selectedClass?.annualTransportFee || 0)) /
    selectedClassMonths
  ).toFixed(2);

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

  async function fetchClasses() {
    try {
      const token = sessionStorage.getItem("token");

      const res = await axios.get("/api/classes/classes", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setClasses(res.data);
    } catch (error) {
      console.log(error);
    }
  };

  async function fetchFees() {
    try {
      setLoadingFees(true);
      const token = sessionStorage.getItem("token");

      const res = await axios.get("/api/fees", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setFees(res.data.fees || []);
    } catch (error) {
      console.error("Error fetching fees:", error);
      showToast("Failed to load fees. Please try again.", "error");
      setFees([]);
    } finally {
      setLoadingFees(false);
    }
  }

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
      // Validation
      if (!classId.trim()) {
        showToast("Please select a class", "error");
        return;
      }

      if (!month.trim()) {
        showToast("Please select a month", "error");
        return;
      }

      if (!selectedClass || Number(calculatedAmount) <= 0) {
        showToast("The selected class has no fee amount configured.", "error");
        return;
      }

      if (!dueDate) {
        showToast("Please set a due date", "error");
        return;
      }

      setLoading(true);
      const token = sessionStorage.getItem("token");
      const feeMonth = `${month} ${year}`;

      const response = await axios.post(
        "/api/fees/add",
        {
          classId,
          feeMonth,
          dueDate,
          status,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      showToast(response.data.message, "success");
      
      // Reset form
      setClassId("");
      setMonth("");
      setYear(new Date().getFullYear());
      setDueDate("");
      setStatus("unpaid");
      
      // Refresh fees list
      fetchFees();
    } catch (error) {
      const errorMessage = error.response?.data?.message || error.message || "Failed to create fee entry";
      showToast(errorMessage, "error");
      console.error("Error adding fee:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleMarkPaid = async (feeId) => {
    try {
      const token = sessionStorage.getItem("token");

      const response = await axios.put(
        `/api/fees/${feeId}/status`,
        {
          status: "paid",
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      showToast(response.data.message || "Fee marked as paid successfully", "success");
      fetchFees();
    } catch (error) {
      const errorMessage = error.response?.data?.message || "Failed to mark fee as paid";
      showToast(errorMessage, "error");
      console.error("Error marking fee as paid:", error);
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-100">
      <Sidebar />

      <div className="flex-1">
        <Navbar />

        <main className="bg-[linear-gradient(180deg,#f8fafc_0%,#f1f5f9_100%)] p-4 md:p-6 lg:p-8">
          <ModulePageHeader
            eyebrow="Finance"
            title="Fee Management"
            subtitle="Create fee entries and track payment status using one consistent ERP UI."
            icon={CreditCard}
            badgeLabel="Finance ledger"
          />

          <section className="grid gap-6 xl:grid-cols-[minmax(0,420px)_minmax(0,1fr)]">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)] md:p-6">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white">
                  <DollarSign size={18} />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-slate-900">
                    Financial Summary
                  </h2>
                  <p className="text-sm text-slate-500">
                    Quick totals for fees collected, pending amounts, and active
                    records.
                  </p>
                </div>
              </div>

              <div className="mt-6 grid gap-3 sm:grid-cols-3">
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <p className="text-xs uppercase tracking-[0.24em] text-slate-400">
                    Records
                  </p>
                  <p className="mt-3 text-3xl font-semibold text-slate-900">
                    {totalRecords}
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <p className="text-xs uppercase tracking-[0.24em] text-slate-400">
                    Collected
                  </p>
                  <p className="mt-3 text-3xl font-semibold text-emerald-600">
                    ₹{totalCollected}
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <p className="text-xs uppercase tracking-[0.24em] text-slate-400">
                    Pending
                  </p>
                  <p className="mt-3 text-3xl font-semibold text-rose-600">
                    ₹{pendingFees}
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)] md:p-6">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white">
                  <Wallet size={18} />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-slate-900">
                    Payment Control
                  </h2>
                  <p className="text-sm text-slate-500">
                    Mark individual fee records as paid and maintain the
                    existing payment workflow.
                  </p>
                </div>
              </div>

              <div className="mt-6 grid gap-4">
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <p className="text-sm text-slate-600">
                    Students with paid fees
                  </p>
                  <p className="mt-3 text-2xl font-semibold text-sky-600">
                    {paidStudents}
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <p className="text-sm text-slate-600">Current fee month</p>
                  <p className="mt-3 text-2xl font-semibold text-slate-900">
                    {month ? `${month} ${year}` : "Not selected"}
                  </p>
                </div>
              </div>
            </div>
          </section>

          <section className="mt-6 grid gap-6 xl:grid-cols-[minmax(0,420px)_minmax(0,1fr)]">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)] md:p-6">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white">
                  <CreditCard size={18} />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-slate-900">
                    Add Fee Entry
                  </h2>
                  <p className="text-sm text-slate-500">
                    Create a new fee record without changing the existing
                    backend flow.
                  </p>
                </div>
              </div>

              <div className="mt-6 grid gap-4">
                <label className="grid gap-3 text-sm font-medium text-slate-700">
                  <div className="flex items-center gap-2">
                    <BookOpen size={16} className="text-cyan-600" />
                    <span>Select Class</span>
                  </div>
                  <select
                    value={classId}
                    onChange={(e) => setClassId(e.target.value)}
                    className="w-full rounded-lg border-2 border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-medium text-slate-700 outline-none transition duration-200 focus:border-cyan-400 focus:bg-white focus:ring-4 focus:ring-cyan-100"
                  >
                    <option value="">Select Class</option>
                    {classes.map((cls) => (
                      <option key={cls._id} value={cls._id}>
                        {cls.className} - {cls.section}
                      </option>
                    ))}
                  </select>
                </label>

                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="grid gap-3 text-sm font-medium text-slate-700">
                    <div className="flex items-center gap-2">
                      <CreditCard size={16} className="text-cyan-600" />
                      <span>Fee Month</span>
                    </div>
                    <select
                      value={month}
                      onChange={(e) => setMonth(e.target.value)}
                      className="w-full rounded-lg border-2 border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-medium text-slate-700 outline-none transition duration-200 focus:border-cyan-400 focus:bg-white focus:ring-4 focus:ring-cyan-100"
                    >
                      <option value="">Select Month</option>
                      {months.map((m) => (
                        <option key={m} value={m}>
                          {m}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="grid gap-3 text-sm font-medium text-slate-700">
                    <div className="flex items-center gap-2">
                      <span className="text-cyan-600">📅</span>
                      <span>Year</span>
                    </div>
                    <select
                      value={year}
                      onChange={(e) => setYear(e.target.value)}
                      className="w-full rounded-lg border-2 border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-medium text-slate-700 outline-none transition duration-200 focus:border-cyan-400 focus:bg-white focus:ring-4 focus:ring-cyan-100"
                    >
                      {years.map((y) => (
                        <option key={y} value={y}>
                          {y}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <label className="grid gap-3 text-sm font-medium text-slate-700">
                  <div className="flex items-center gap-2">
                    <DollarSign size={16} className="text-cyan-600" />
                    <span>Calculated Monthly Amount (₹)</span>
                  </div>
                  <input
                    type="number"
                    placeholder="Select a class"
                    value={classId ? calculatedAmount : ""}
                    readOnly
                    className="w-full rounded-lg border-2 border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-medium text-slate-700 outline-none transition duration-200 focus:border-cyan-400 focus:bg-white focus:ring-4 focus:ring-cyan-100"
                  />
                </label>

                <label className="grid gap-3 text-sm font-medium text-slate-700">
                  <div className="flex items-center gap-2">
                    <span className="text-cyan-600">📅</span>
                    <span>Due Date</span>
                  </div>
                  <input
                    type="date"
                    value={dueDate}
                    onChange={(e) => setDueDate(e.target.value)}
                    className="w-full rounded-lg border-2 border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-medium text-slate-700 outline-none transition duration-200 focus:border-cyan-400 focus:bg-white focus:ring-4 focus:ring-cyan-100"
                  />
                </label>

                <label className="grid gap-3 text-sm font-medium text-slate-700">
                  <div className="flex items-center gap-2">
                    <span className="text-cyan-600">✓</span>
                    <span>Payment Status</span>
                  </div>
                  <select
                    value={status}
                    onChange={(e) => setStatus(e.target.value)}
                    className="w-full rounded-lg border-2 border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-medium text-slate-700 outline-none transition duration-200 focus:border-cyan-400 focus:bg-white focus:ring-4 focus:ring-cyan-100"
                  >
                    <option value="unpaid">Unpaid</option>
                    <option value="paid">Paid</option>
                  </select>
                </label>

                <button
                  onClick={handleAddFee}
                  disabled={loading}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-cyan-600 to-cyan-700 px-4 py-3 text-sm font-semibold text-white shadow-[0_12px_24px_-14px_rgba(6,182,212,0.6)] transition duration-200 hover:-translate-y-0.5 hover:shadow-[0_16px_32px_-14px_rgba(6,182,212,0.7)] disabled:bg-slate-400 disabled:cursor-not-allowed disabled:opacity-70 disabled:hover:translate-y-0"
                >
                  <CreditCard size={16} />
                  {loading ? "Creating..." : "Create Fee Entry"}
                </button>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)] md:p-6">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white">
                  <BarChart3 size={18} />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-slate-900">
                    Fee Records
                  </h2>
                  <p className="text-sm text-slate-500">
                    Browse all fee entries and update payment status in the
                    existing flow.
                  </p>
                </div>
              </div>

              <div className="mt-6 overflow-x-auto">
                <table className="min-w-full text-left text-sm">
                  <thead className="bg-slate-50 text-slate-600">
                    <tr>
                      <th className="px-4 py-3 font-semibold">Class</th>
                      <th className="px-4 py-3 font-semibold">Month</th>
                      <th className="px-4 py-3 font-semibold">Amount</th>
                      <th className="px-4 py-3 font-semibold">Due Date</th>
                      <th className="px-4 py-3 font-semibold">Status</th>
                      <th className="px-4 py-3 font-semibold">Action</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-200 bg-white">
                    {fees.length > 0 ? (
                      fees.map((fee) => (
                        <tr
                          key={fee._id}
                          className="transition duration-200 hover:bg-slate-50/80"
                        >
                          <td className="px-4 py-3 text-slate-700">
                            {fee.classId?.className} - {fee.classId?.section}
                          </td>
                          <td className="px-4 py-3 text-slate-600">
                            {fee.feeMonth}
                          </td>
                          <td className="px-4 py-3 text-slate-600">
                            ₹{fee.amount}
                          </td>
                          <td className="px-4 py-3 text-slate-600">
                            {new Date(fee.dueDate).toLocaleDateString("en-GB")}
                          </td>
                          <td className="px-4 py-3">
                            {fee.status === "paid" ? (
                              <span className="inline-flex items-center rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                                Paid
                              </span>
                            ) : (
                              <span className="inline-flex items-center rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
                                Unpaid
                              </span>
                            )}
                          </td>
                          <td className="px-4 py-3">
                            {fee.status === "unpaid" ? (
                              <button
                                onClick={() => handleMarkPaid(fee._id)}
                                className="inline-flex items-center rounded-xl bg-slate-900 px-3 py-2 text-xs font-semibold text-white transition duration-200 hover:bg-slate-800"
                              >
                                Mark Paid
                              </button>
                            ) : (
                              <span className="text-slate-500 text-sm">
                                Completed
                              </span>
                            )}
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td
                          colSpan="6"
                          className="px-4 py-10 text-center text-slate-500"
                        >
                          No fee records available.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
};

export default Fees;
