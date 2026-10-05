import { useEffect, useState } from "react";
import axios from "axios";
import { CalendarRange, CircleDollarSign, Clock3 } from "lucide-react";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";
import ModulePageHeader from "../components/layout/ModulePageHeader";
import { useNotification } from "../components/layout/NotificationProvider";

const salaryApiBase = (import.meta.env.VITE_API_URL || "/api").replace(/\/$/, "");

const currentPeriod = () => { const now = new Date(); return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`; };

const MyTeacherSalary = () => {
  const { showToast } = useNotification();
  const [period, setPeriod] = useState(currentPeriod());
  const [data, setData] = useState(null);

  useEffect(() => {
    const [year, month] = period.split("-");
    const token = sessionStorage.getItem("token");
    axios.get(`${salaryApiBase}/salaries/my?month=${month}&year=${year}`, { headers: { Authorization: `Bearer ${token}` } })
      .then((response) => setData(response.data))
      .catch((error) => showToast(error.response?.data?.message || "Unable to load salary details.", "error"));
  }, [period, showToast]);

  const salary = data?.salary;
  return <div className="flex min-h-screen bg-slate-100"><Sidebar /><div className="flex-1"><Navbar /><main className="bg-[linear-gradient(180deg,#f8fafc_0%,#f1f5f9_100%)] p-4 md:p-8">
    <ModulePageHeader eyebrow="Teacher Portal" title="My Salary & Attendance" subtitle="Review your monthly payment and attendance record." icon={CircleDollarSign} badgeLabel="Private" />
    <div className="mb-5 flex items-center gap-2 text-sm font-semibold text-slate-700"><CalendarRange size={18} /> Month <input type="month" value={period} onChange={(event) => setPeriod(event.target.value)} className="rounded-lg border border-slate-300 bg-white px-3 py-2 font-normal" /></div>
    <section className="grid gap-5 md:grid-cols-2"><div className="rounded-2xl bg-slate-900 p-6 text-white shadow-sm"><p className="text-sm text-slate-300">Final salary</p><p className="mt-2 text-4xl font-bold">₹{(salary?.finalSalary || 0).toLocaleString()}</p><p className="mt-4 inline-flex rounded-full bg-white/10 px-3 py-1 text-sm capitalize">{salary?.status || "Not generated"}</p><div className="mt-6 grid grid-cols-3 gap-3 text-sm"><div><p className="text-slate-400">Basic</p><p>₹{(salary?.basicSalary || 0).toLocaleString()}</p></div><div><p className="text-slate-400">Allowance</p><p>₹{(salary?.allowance || 0).toLocaleString()}</p></div><div><p className="text-slate-400">Deduction</p><p>₹{(salary?.deduction || 0).toLocaleString()}</p></div></div></div><div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><div className="flex items-center gap-2 text-slate-900"><Clock3 size={20} /><h2 className="text-lg font-semibold">Monthly attendance</h2></div><div className="mt-6 grid grid-cols-3 gap-3 text-center"><div className="rounded-xl bg-emerald-50 p-4"><p className="text-2xl font-bold text-emerald-700">{data?.attendance?.present || 0}</p><p className="text-xs text-slate-600">Present</p></div><div className="rounded-xl bg-amber-50 p-4"><p className="text-2xl font-bold text-amber-700">{data?.attendance?.late || 0}</p><p className="text-xs text-slate-600">Late</p></div><div className="rounded-xl bg-slate-100 p-4"><p className="text-2xl font-bold text-slate-700">{data?.attendance?.total || 0}</p><p className="text-xs text-slate-600">Marked days</p></div></div>{salary?.paidAt && <p className="mt-6 text-sm text-slate-500">Paid on {new Date(salary.paidAt).toLocaleDateString()}</p>}</div></section>
  </main></div></div>;
};
export default MyTeacherSalary;
