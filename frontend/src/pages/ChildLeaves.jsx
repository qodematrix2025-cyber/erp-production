import {useState, useEffect} from "react";
import { useNotification } from "../components/layout/NotificationProvider";
import axios from "axios";
import { CheckCircle2, Clock3, FileText, XCircle } from "lucide-react";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";
import ModulePageHeader from "../components/layout/ModulePageHeader";

const ChildLeaves = () => {
  const [leaves, setLeaves] = useState([]);
  const { showToast, confirmAction } = useNotification();

  const fetchLeaves = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.get("/api/leaves/child", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setLeaves(res.data.leaves);
    } catch (error) {
      console.error(error);
      showToast("Failed to fetch child leave history", "error");
    }
  };

  useEffect(() => {
    fetchLeaves();
  }, []);

  const approvedLeaves = leaves.filter((leave) => leave.status === "approved");
  const pendingLeaves = leaves.filter((leave) => leave.status === "pending");

  return (
    <div className="flex min-h-screen bg-slate-100">
      <Sidebar />

      <div className="flex-1">
        <Navbar />

        <main className="bg-[linear-gradient(180deg,#f8fafc_0%,#f1f5f9_100%)] p-4 md:p-6 lg:p-8">
          <ModulePageHeader
            eyebrow="Parent"
            title="Child Leave History"
            subtitle="Track every leave request raised for your child in one place."
            icon={FileText}
            badgeLabel="Leave ledger"
          />

          <section className="mb-6 grid gap-4 md:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)]">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">
                    Total Requests
                  </p>
                  <h3 className="mt-2 text-2xl font-bold text-slate-900">
                    {leaves.length}
                  </h3>
                </div>

                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
                  <FileText size={18} />
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)]">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">
                    Pending
                  </p>
                  <h3 className="mt-2 text-2xl font-bold text-amber-600">
                    {pendingLeaves.length}
                  </h3>
                </div>

                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
                  <Clock3 size={18} />
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)]">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">
                    Approved
                  </p>
                  <h3 className="mt-2 text-2xl font-bold text-emerald-600">
                    {approvedLeaves.length}
                  </h3>
                </div>

                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-700">
                  <CheckCircle2 size={18} />
                </div>
              </div>
            </div>
          </section>

          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)]">
            <div className="border-b border-slate-200 px-4 py-4 md:px-5">
              <h2 className="text-lg font-semibold text-slate-900">
                Leave History
              </h2>
              <p className="text-sm text-slate-500">
                A complete view of the child’s leave record.
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    <th className="px-4 py-3 font-semibold">#</th>
                    <th className="px-4 py-3 font-semibold">Leave Type</th>
                    <th className="px-4 py-3 font-semibold">From Date</th>
                    <th className="px-4 py-3 font-semibold">To Date</th>
                    <th className="px-4 py-3 font-semibold">Reason</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-200 bg-white">
                  {leaves.length > 0 ? (
                    leaves.map((leave, index) => (
                      <tr
                        key={leave._id}
                        className="transition duration-200 hover:bg-slate-50/80"
                      >
                        <td className="px-4 py-3 font-medium text-slate-800">
                          {index + 1}
                        </td>

                        <td className="px-4 py-3 text-slate-700">
                          {leave.leaveType}
                        </td>

                        <td className="px-4 py-3 text-slate-600">
                          {new Date(leave.fromDate).toLocaleDateString(
                            "en-GB",
                            {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                            },
                          )}
                        </td>

                        <td className="px-4 py-3 text-slate-600">
                          {new Date(leave.toDate).toLocaleDateString("en-GB", {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          })}
                        </td>

                        <td className="px-4 py-3 text-slate-700">
                          {leave.reason}
                        </td>

                        <td className="px-4 py-3">
                          {leave.status === "pending" && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
                              <Clock3 size={14} />
                              Pending
                            </span>
                          )}

                          {leave.status === "approved" && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                              <CheckCircle2 size={14} />
                              Approved
                            </span>
                          )}

                          {leave.status === "rejected" && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700">
                              <XCircle size={14} />
                              Rejected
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
                        No leave history found.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
};

export default ChildLeaves;
