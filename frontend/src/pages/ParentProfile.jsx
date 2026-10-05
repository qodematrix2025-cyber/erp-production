import { useEffect, useState } from "react";
import axios from "axios";
import { Home, ShieldCheck, UserCheck } from "lucide-react";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";
import ModulePageHeader from "../components/layout/ModulePageHeader";

const ParentProfile = () => {
  const [child, setChild] = useState(null);
  const [relation, setRelation] = useState("");

  async function fetchChildProfile() {
    try {
      const token = sessionStorage.getItem("token");
      const res = await axios.get("/api/parents/my-child", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setChild(res.data.child);
      setRelation(res.data.relation);
    } catch (error) {
      console.log(error);
    }
  };

  

useEffect(() => {
    fetchChildProfile();
  }, []);

  return (
    <div className="flex min-h-screen bg-slate-100">
      <Sidebar />
      <div className="flex-1">
        <Navbar />
        <main className="bg-[linear-gradient(180deg,#f8fafc_0%,#f1f5f9_100%)] p-4 md:p-6 lg:p-8">
          <ModulePageHeader
            eyebrow="Student Profile"
            title="Child Profile"
            subtitle="View your child's academic and school details in a unified parent dashboard."
            icon={UserCheck}
            badgeLabel="Profile"
            badgeIcon={ShieldCheck}
          />

          <section className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)]">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)]">
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-900 text-white">
                  <Home size={20} />
                </div>
                <div>
                  <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Child Details</p>
                  <h2 className="mt-2 text-xl font-semibold text-slate-900">{child?.name || "Loading..."}</h2>
                </div>
              </div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)]">
              <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Relation</p>
              <p className="mt-2 text-3xl font-semibold text-slate-900 capitalize">{relation || "-"}</p>
            </div>
          </section>

          <section className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)]">
            <div className="border-b border-slate-200 px-4 py-4 md:px-5">
              <h2 className="text-lg font-semibold text-slate-900">Profile Information</h2>
            </div>
            <div className="grid gap-4 p-5 md:grid-cols-2">
              <div className="rounded-2xl bg-slate-50 p-4">
                <p className="text-sm text-slate-500">Email</p>
                <p className="mt-2 text-lg font-semibold text-slate-900">{child?.email}</p>
              </div>
              <div className="rounded-2xl bg-slate-50 p-4">
                <p className="text-sm text-slate-500">Class</p>
                <p className="mt-2 text-lg font-semibold text-slate-900">{child?.className}</p>
              </div>
              <div className="rounded-2xl bg-slate-50 p-4">
                <p className="text-sm text-slate-500">Section</p>
                <p className="mt-2 text-lg font-semibold text-slate-900">{child?.section}</p>
              </div>
              <div className="rounded-2xl bg-slate-50 p-4">
                <p className="text-sm text-slate-500">School</p>
                <p className="mt-2 text-lg font-semibold text-slate-900">{child?.schoolName}</p>
              </div>
            </div>
            <div className="border-t border-slate-200 px-4 py-5 md:px-5">
              <span className={`inline-flex items-center gap-2 rounded-full px-3 py-1 text-sm font-semibold ${child?.isActive ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-700"}`}>
                <ShieldCheck size={14} />
                {child?.isActive ? "Active" : "Inactive"}
              </span>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
};

export default ParentProfile;
