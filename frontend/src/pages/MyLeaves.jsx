import {useState, useEffect} from "react";
import axios from "axios";
import { useNotification } from "../components/layout/NotificationProvider";
import { CalendarDays, ClipboardList, ShieldCheck } from "lucide-react";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";
import ModulePageHeader from "../components/layout/ModulePageHeader";

const MyLeaves = () => {
  const [leaves, setLeaves] = useState([]);
  const { showToast, confirmAction } = useNotification();

  const fetchMyLeaves = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.get("/api/leaves/my-leaves", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setLeaves(res.data.leaves);
    } catch (error) {
      console.error(error);
      showToast("Failed to fetch leave history", "error");
    }
  };

  useEffect(() => {
    fetchMyLeaves();
  }, []);

  const totalLeaves = leaves.length;
  const approvedLeaves = leaves.filter((item) => item.status === "approved").length;
  const pendingLeaves = leaves.filter((item) => item.status === "pending").length;
  const rejectedLeaves = leaves.filter((item) => item.status === "rejected").length;

  return (
    <div className="flex min-h-screen bg-slate-100">
      <Sidebar />

      <div className="flex-1">
        <Navbar />

        <main className="bg-[linear-gradient(180deg,#f8fafc_0%,#f1f5f9_100%)] p-4 md:p-6 lg:p-8">
          <ModulePageHeader
            eyebrow="Attendance"
            title="My Leaves"
            subtitle="Review your leave requests, current status, and history in one polished ERP view."
            icon={ClipboardList}
            badgeLabel="Leave tracker"
            badgeIcon={ShieldCheck}
          />

          <section className="grid gap-6 xl:grid-cols-4 mt-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)]">
              <div className="flex items-center gap-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-900 text-white">
                  <CalendarDays size={20} />
                </div>
                <div>
                  <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Total Requests</p>
                  <p className="mt-2 text-3xl font-semibold text-slate-900">{totalLeaves}</p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)]">
              <div className="flex items-center gap-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-600 text-white">
                  <ShieldCheck size={20} />
                </div>
                <div>
                  <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Approved</p>
                  <p className="mt-2 text-3xl font-semibold text-emerald-700">{approvedLeaves}</p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)]">
              <div className="flex items-center gap-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-500 text-white">
                  <CalendarDays size={20} />
                </div>
                <div>
                  <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Pending</p>
                  <p className="mt-2 text-3xl font-semibold text-amber-700">{pendingLeaves}</p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)]">
              <div className="flex items-center gap-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-rose-600 text-white">
                  <ClipboardList size={20} />
                </div>
                <div>
                  <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Rejected</p>
                  <p className="mt-2 text-3xl font-semibold text-rose-600">{rejectedLeaves}</p>
                </div>
              </div>
            </div>
          </section>

          <section className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)]">
            <div className="border-b border-slate-200 px-4 py-4 md:px-5">
              <h2 className="text-lg font-semibold text-slate-900">Leave History</h2>
              <p className="mt-1 text-sm text-slate-500">All past leave requests and current approval status.</p>
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    <th className="px-4 py-3 font-semibold">#</th>
                    <th className="px-4 py-3 font-semibold">Leave Type</th>
                    <th className="px-4 py-3 font-semibold">From</th>
                    <th className="px-4 py-3 font-semibold">To</th>
                    <th className="px-4 py-3 font-semibold">Reason</th>
                    <th className="px-4 py-3 font-semibold">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 bg-white">
                  {leaves.length > 0 ? (
                    leaves.map((leave, index) => (
                      <tr key={leave._id} className="transition duration-200 hover:bg-slate-50/80">
                        <td className="px-4 py-3 font-semibold text-slate-900">{index + 1}</td>
                        <td className="px-4 py-3 text-slate-600">{leave.leaveType}</td>
                        <td className="px-4 py-3 text-slate-600">{new Date(leave.fromDate).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}</td>
                        <td className="px-4 py-3 text-slate-600">{new Date(leave.toDate).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}</td>
                        <td className="px-4 py-3 text-slate-600">{leave.reason}</td>
                        <td className="px-4 py-3">
                          {leave.status === "pending" ? (
                            <span className="inline-flex rounded-full bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">Pending</span>
                          ) : leave.status === "approved" ? (
                            <span className="inline-flex rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">Approved</span>
                          ) : (
                            <span className="inline-flex rounded-full bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700">Rejected</span>
                          )}
                        </td>
                      </tr>
                    ))
                  ) : (
                    <tr>
                      <td colSpan="6" className="px-4 py-10 text-center text-slate-500">No leave history found.</td>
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

export default MyLeaves;
