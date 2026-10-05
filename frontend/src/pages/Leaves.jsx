import {useState, useEffect} from "react";
import { useNotification } from "../components/layout/NotificationProvider";
import axios from "axios";
import {
  ClipboardList,
  CalendarDays,
  CheckCircle2,
  ShieldCheck,
  XCircle,
} from "lucide-react";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";
import ModulePageHeader from "../components/layout/ModulePageHeader";

const Leaves = () => {
  const [leaves, setLeaves] = useState([]);
  const { showToast, confirmAction } = useNotification();

  async function fetchLeaves() {
    try {
      const token = sessionStorage.getItem("token");

      const res = await axios.get("/api/leaves/all", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setLeaves(res.data.leaves);
    } catch (error) {
      console.error(error);
      showToast("Failed to fetch leave requests", "error");
    }
  };

  useEffect(() => {
    fetchLeaves();
  }, []);

  const approveLeave = async (leaveId) => {
    const confirmed = await confirmAction("Confirm action", "Approve this leave request?");
      if (!confirmed) return;

    try {
      const token = sessionStorage.getItem("token");

      await axios.put(
        `/api/leaves/approve/${leaveId}`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      showToast("Leave approved successfully");
      fetchLeaves();
    } catch (error) {
      console.error(error);
      showToast(error.response?.data?.message || "Failed to approve leave", "error");
    }
  };

  const rejectLeave = async (leaveId) => {
    const confirmed = await confirmAction("Confirm action", "Reject this leave request?");
      if (!confirmed) return;

    try {
      const token = sessionStorage.getItem("token");

      await axios.put(
        `/api/leaves/reject/${leaveId}`,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      showToast("Leave rejected successfully", "error");
      fetchLeaves();
    } catch (error) {
      console.error(error);
      showToast(error.response?.data?.message || "Failed to reject leave", "error");
    }
  };

  const pendingCount = leaves.filter(
    (leave) => leave.status === "pending",
  ).length;
  const approvedCount = leaves.filter(
    (leave) => leave.status === "approved",
  ).length;
  const rejectedCount = leaves.filter(
    (leave) => leave.status === "rejected",
  ).length;

  return (
    <div className="flex min-h-screen bg-slate-100">
      <Sidebar />

      <div className="flex-1">
        <Navbar />

        <main className="bg-[linear-gradient(180deg,#f8fafc_0%,#f1f5f9_100%)] p-4 md:p-6 lg:p-8">
          <ModulePageHeader
            eyebrow="Human Resources"
            title="Leave Management"
            subtitle="Review and approve leave requests while preserving the current workflow."
            icon={ClipboardList}
            badgeLabel="Leave requests"
            badgeIcon={ShieldCheck}
          />

          <section className="grid gap-6 xl:grid-cols-[minmax(0,420px)_minmax(0,1fr)]">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)] md:p-6">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white">
                  <CalendarDays size={18} />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-slate-900">
                    Leave Summary
                  </h2>
                  <p className="text-sm text-slate-500">
                    Track pending, approved and rejected requests at a glance.
                  </p>
                </div>
              </div>

              <div className="mt-6 grid gap-3 sm:grid-cols-3">
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <p className="text-xs uppercase tracking-[0.24em] text-slate-400">
                    Pending
                  </p>
                  <p className="mt-3 text-3xl font-semibold text-amber-600">
                    {pendingCount}
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <p className="text-xs uppercase tracking-[0.24em] text-slate-400">
                    Approved
                  </p>
                  <p className="mt-3 text-3xl font-semibold text-emerald-600">
                    {approvedCount}
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-200 bg-slate-50 p-4">
                  <p className="text-xs uppercase tracking-[0.24em] text-slate-400">
                    Rejected
                  </p>
                  <p className="mt-3 text-3xl font-semibold text-rose-600">
                    {rejectedCount}
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)] md:p-6">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white">
                  <ClipboardList size={18} />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-slate-900">
                    Request Actions
                  </h2>
                  <p className="text-sm text-slate-500">
                    Use action buttons to update request status immediately.
                  </p>
                </div>
              </div>

              <div className="mt-6 space-y-3 text-sm text-slate-600">
                <p>
                  Approve requests that are valid and reject requests that do
                  not meet policy. The current logic and workflow remain
                  unchanged.
                </p>
                <p>
                  Each row includes a status badge and action buttons for quick
                  review.
                </p>
              </div>
            </div>
          </section>

          <section className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)]">
            <div className="border-b border-slate-200 px-4 py-4 md:px-5">
              <h2 className="text-lg font-semibold text-slate-900">
                Leave Requests
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Review all submitted leave requests and change their status.
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    <th className="px-4 py-3 font-semibold">#</th>
                    <th className="px-4 py-3 font-semibold">Name</th>
                    <th className="px-4 py-3 font-semibold">Role</th>
                    <th className="px-4 py-3 font-semibold">Type</th>
                    <th className="px-4 py-3 font-semibold">From</th>
                    <th className="px-4 py-3 font-semibold">To</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                    <th className="px-4 py-3 font-semibold">Action</th>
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
                        <td className="px-4 py-3 text-slate-600">
                          {leave.userId?.name}
                        </td>
                        <td className="px-4 py-3 capitalize text-slate-600">
                          {leave.role}
                        </td>
                        <td className="px-4 py-3 text-slate-600">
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
                        <td className="px-4 py-3">
                          {leave.status === "pending" ? (
                            <span className="inline-flex items-center rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
                              Pending
                            </span>
                          ) : leave.status === "approved" ? (
                            <span className="inline-flex items-center rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                              Approved
                            </span>
                          ) : (
                            <span className="inline-flex items-center rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700">
                              Rejected
                            </span>
                          )}
                        </td>
                        <td className="px-4 py-3">
                          {leave.status === "pending" ? (
                            <div className="flex flex-wrap gap-2">
                              <button
                                onClick={() => approveLeave(leave._id)}
                                className="inline-flex items-center gap-2 rounded-xl bg-emerald-600 px-3 py-2 text-xs font-semibold text-white transition duration-200 hover:bg-emerald-700"
                              >
                                <CheckCircle2 size={14} />
                                Approve
                              </button>
                              <button
                                onClick={() => rejectLeave(leave._id)}
                                className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-3 py-2 text-xs font-semibold text-white transition duration-200 hover:bg-rose-700"
                              >
                                <XCircle size={14} />
                                Reject
                              </button>
                            </div>
                          ) : (
                            <span className="text-sm text-slate-500">
                              Reviewed
                            </span>
                          )}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td
                        colSpan="8"
                        className="px-4 py-10 text-center text-slate-500"
                      >
                        No leave requests found.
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

export default Leaves;
