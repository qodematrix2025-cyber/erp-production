import {useEffect, useState} from "react";
import { useNotification } from "../components/layout/NotificationProvider";
import axios from "axios";
import { CreditCard, Wallet, CheckCircle2 } from "lucide-react";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";
import ModulePageHeader from "../components/layout/ModulePageHeader";

const StudentFees = () => {
  const [fees, setFees] = useState([]);
  const { showToast, confirmAction } = useNotification();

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

      const res = await axios.get("/api/fees/my-fees", {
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
        `/api/fees/pay/${feeId}`,
        {
          status: "paid",
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      showToast(res.data.message, "error");

      fetchFees();
    } catch (error) {
      showToast(error.response?.data?.message, "error");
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
            title="My Fees"
            subtitle="Review your fee summary, payments, and due amounts in one place."
            icon={Wallet}
            badgeLabel="Fee status"
            badgeIcon={CreditCard}
          />

          <section className="grid gap-6 xl:grid-cols-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)]">
              <p className="text-xs uppercase tracking-[0.24em] text-slate-400">
                Total Fees
              </p>
              <p className="mt-3 text-3xl font-semibold text-slate-900">
                ₹{summary.totalFees}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)]">
              <p className="text-xs uppercase tracking-[0.24em] text-slate-400">
                Paid Fees
              </p>
              <p className="mt-3 text-3xl font-semibold text-emerald-700">
                ₹{summary.paidFees}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)]">
              <p className="text-xs uppercase tracking-[0.24em] text-slate-400">
                Pending Fees
              </p>
              <p className="mt-3 text-3xl font-semibold text-rose-600">
                ₹{summary.pendingFees}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)]">
              <p className="text-xs uppercase tracking-[0.24em] text-slate-400">
                Payment Status
              </p>
              <p
                className={`mt-3 text-3xl font-semibold ${summary.paymentStatus === "Fully Paid" ? "text-emerald-700" : summary.paymentStatus === "Partially Paid" ? "text-amber-700" : "text-rose-600"}`}
              >
                {summary.paymentStatus}
              </p>
            </div>
          </section>

          <section className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)]">
            <div className="border-b border-slate-200 px-4 py-4 md:px-5">
              <h2 className="text-lg font-semibold text-slate-900">
                Fee Records
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Fee Month</th>
                    <th className="px-4 py-3 font-semibold">Amount</th>
                    <th className="px-4 py-3 font-semibold">Due Date</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                    <th className="px-4 py-3 font-semibold">Payment Date</th>
                    <th className="px-4 py-3 font-semibold">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white">
                  {fees.map((item) => (
                    <tr
                      key={item._id}
                      className="transition duration-200 hover:bg-slate-50/80"
                    >
                      <td className="px-4 py-3 text-slate-700">
                        {item.feeMonth}
                      </td>
                      <td className="px-4 py-3 text-slate-700">
                        ₹{item.amount}
                      </td>
                      <td
                        className={`px-4 py-3 text-slate-600 ${item.status === "unpaid" && new Date(item.dueDate) < new Date() ? "text-rose-600 font-semibold" : ""}`}
                      >
                        {new Date(item.dueDate).toLocaleDateString("en-GB", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })}
                      </td>
                      <td className="px-4 py-3">
                        <span
                          className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${item.status === "paid" ? "bg-emerald-50 text-emerald-700" : new Date(item.dueDate) < new Date() ? "bg-rose-50 text-rose-700" : "bg-amber-50 text-amber-700"}`}
                        >
                          {item.status === "paid"
                            ? "Paid"
                            : new Date(item.dueDate) < new Date()
                              ? "Overdue"
                              : "Unpaid"}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-slate-600">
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
                      <td className="px-4 py-3">
                        {item.status === "unpaid" ? (
                          <button
                            onClick={() => handlePayFees(item._id)}
                            className="inline-flex items-center gap-2 rounded-2xl bg-blue-600 px-3 py-2 text-xs font-semibold text-white transition duration-200 hover:bg-blue-700"
                          >
                            <CreditCard size={14} />
                            Pay Fees
                          </button>
                        ) : (
                          <span className="inline-flex items-center gap-2 rounded-2xl bg-emerald-50 px-3 py-2 text-xs font-semibold text-emerald-700">
                            <CheckCircle2 size={14} />
                            Paid
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {fees.length === 0 && (
              <div className="p-6 text-center text-slate-500">
                No fee records found.
              </div>
            )}
          </section>
        </main>
      </div>
    </div>
  );
};

export default StudentFees;
