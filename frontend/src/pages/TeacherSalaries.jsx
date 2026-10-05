import { useEffect, useState } from "react";
import axios from "axios";
import { CalendarRange, CircleDollarSign } from "lucide-react";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";
import ModulePageHeader from "../components/layout/ModulePageHeader";
import { useNotification } from "../components/layout/NotificationProvider";

const salaryApiBase = (import.meta.env.VITE_API_URL || "/api").replace(/\/$/, "");

const currentPeriod = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}`;
};

const TeacherSalaries = () => {
  const { showToast } = useNotification();
  const [period, setPeriod] = useState(currentPeriod());
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(false);

  const fetchSalaries = async () => {
    const [year, month] = period.split("-");
    try {
      setLoading(true);
      const token = sessionStorage.getItem("token");
      const response = await axios.get(`${salaryApiBase}/salaries?month=${month}&year=${year}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setRows(response.data.teachers || []);
    } catch (error) {
      showToast(error.response?.data?.message || "Unable to load teacher salaries.", "error");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    fetchSalaries();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [period]);

  const saveSalary = async (row) => {
    const [year, month] = period.split("-");
    try {
      const token = sessionStorage.getItem("token");
      await axios.put(`${salaryApiBase}/salaries/${row.teacher._id}`, {
        month,
        year,
        basicSalary: row.salary?.basicSalary || 0,
        allowance: row.salary?.allowance || 0,
        deduction: row.salary?.deduction || 0,
        status: row.salary?.status || "pending",
        paymentMethod: row.salary?.paymentMethod || "",
        remarks: row.salary?.remarks || "",
      }, { headers: { Authorization: `Bearer ${token}` } });
      showToast("Salary saved successfully.");
      fetchSalaries();
    } catch (error) {
      showToast(error.response?.data?.message || "Unable to save salary.", "error");
    }
  };

  const updateRow = (teacherId, field, value) => {
    setRows((current) => current.map((row) => row.teacher._id === teacherId
      ? { ...row, salary: { ...(row.salary || {}), [field]: value } }
      : row));
  };

  return <div className="flex min-h-screen bg-slate-100"><Sidebar /><div className="flex-1"><Navbar /><main className="bg-[linear-gradient(180deg,#f8fafc_0%,#f1f5f9_100%)] p-4 md:p-8">
    <ModulePageHeader eyebrow="Finance" title="Teacher Salaries" subtitle="Manage monthly teacher payments and attendance-linked records." icon={CircleDollarSign} badgeLabel="Principal" />
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm md:p-6">
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3"><label className="flex items-center gap-2 text-sm font-semibold text-slate-700"><CalendarRange size={18} /> Salary month<input type="month" value={period} onChange={(event) => setPeriod(event.target.value)} className="rounded-lg border border-slate-300 px-3 py-2 font-normal" /></label><span className="text-sm text-slate-500">{rows.length} teachers</span></div>
        <div className="overflow-x-auto"><table className="w-full min-w-225 text-left text-sm"><thead className="border-b border-slate-200 text-xs uppercase tracking-wider text-slate-500"><tr><th className="px-3 py-3">Teacher</th><th className="px-3 py-3">Attendance</th><th className="px-3 py-3">Basic</th><th className="px-3 py-3">Allowance</th><th className="px-3 py-3">Deduction</th><th className="px-3 py-3">Final</th><th className="px-3 py-3">Status</th><th className="px-3 py-3">Action</th></tr></thead><tbody>{rows.map((row) => { const salary = row.salary || {}; const finalSalary = Math.max(0, (Number(salary.basicSalary) || 0) + (Number(salary.allowance) || 0) - (Number(salary.deduction) || 0)); return <tr key={row.teacher._id} className="border-b border-slate-100"><td className="px-3 py-4"><p className="font-semibold text-slate-900">{row.teacher.name}</p><p className="text-xs text-slate-500">{row.teacher.email}</p></td><td className="px-3 py-4"><span className="font-semibold text-emerald-700">{row.attendance.present} present</span><span className="ml-2 text-amber-700">{row.attendance.late} late</span><p className="text-xs text-slate-500">{row.attendance.total} marked days</p></td><td className="px-3 py-4"><input type="number" min="0" value={salary.basicSalary ?? ""} onChange={(e) => updateRow(row.teacher._id, "basicSalary", e.target.value)} className="w-28 rounded-lg border border-slate-300 px-2 py-2" /></td><td className="px-3 py-4"><input type="number" min="0" value={salary.allowance ?? ""} onChange={(e) => updateRow(row.teacher._id, "allowance", e.target.value)} className="w-24 rounded-lg border border-slate-300 px-2 py-2" /></td><td className="px-3 py-4"><input type="number" min="0" value={salary.deduction ?? ""} onChange={(e) => updateRow(row.teacher._id, "deduction", e.target.value)} className="w-24 rounded-lg border border-slate-300 px-2 py-2" /></td><td className="px-3 py-4 font-bold text-slate-900">₹{finalSalary.toLocaleString()}</td><td className="px-3 py-4"><select value={salary.status || "pending"} onChange={(e) => updateRow(row.teacher._id, "status", e.target.value)} className="rounded-lg border border-slate-300 px-2 py-2"><option value="pending">Pending</option><option value="paid">Paid</option><option value="partially-paid">Partial</option></select></td><td className="px-3 py-4"><button type="button" onClick={() => saveSalary(row)} className="rounded-lg bg-slate-900 px-3 py-2 font-semibold text-white hover:bg-slate-700">Save</button></td></tr>; })}</tbody></table></div>
      {!loading && rows.length === 0 && <p className="py-10 text-center text-slate-500">No teachers found.</p>}{loading && <p className="py-10 text-center text-slate-500">Loading salary records...</p>}
    </section>
  </main></div></div>;
};

export default TeacherSalaries;
