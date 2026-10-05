import { useEffect, useState } from "react";
import axios from "axios";
import { Bell, Megaphone, Users } from "lucide-react";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";
import ModulePageHeader from "../components/layout/ModulePageHeader";

const StudentNotices = () => {
  const [notices, setNotices] = useState([]);

  async function fetchNotices() {
    try {
      const token = sessionStorage.getItem("token");
      const res = await axios.get("/api/notices", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      setNotices(res.data.notices);
    } catch (error) {
      console.log(error);
    }
  };

  

useEffect(() => {
    fetchNotices();
  }, []);

  return (
    <div className="flex min-h-screen bg-slate-100">
      <Sidebar />
      <div className="flex-1">
        <Navbar />
        <main className="bg-[linear-gradient(180deg,#f8fafc_0%,#f1f5f9_100%)] p-4 md:p-6 lg:p-8">
          <ModulePageHeader
            eyebrow="Announcements"
            title="Notice Board"
            subtitle="Review all school notices and stay informed about important updates."
            icon={Megaphone}
            badgeLabel="Latest"
            badgeIcon={Bell}
          />

          <section className="grid gap-6 lg:grid-cols-[minmax(0,320px)_minmax(0,1fr)]">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)]">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Total Notices</p>
                  <p className="mt-2 text-3xl font-semibold text-slate-900">{notices.length}</p>
                </div>
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-900 text-white">
                  <Users size={20} />
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)]">
              <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Top notice</p>
              <p className="mt-2 text-xl font-semibold text-slate-900">{notices[0]?.title || "No notices yet"}</p>
              <p className="mt-3 text-sm text-slate-500">{notices[0]?.description?.slice(0, 120) || "Stay alerted for new school communication."}</p>
            </div>
          </section>

          <section className="mt-6 space-y-4">
            {notices.length > 0 ? (
              notices.map((notice) => (
                <article key={notice._id} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.05)]">
                  <div className="flex items-center justify-between gap-4">
                    <div>
                      <h2 className="text-xl font-semibold text-slate-900">{notice.title}</h2>
                      <p className="mt-1 text-sm text-slate-500 capitalize">{notice.audience}</p>
                    </div>
                    <span className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-700">
                      <Bell size={12} />
                      {new Date(notice.createdAt).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" })}
                    </span>
                  </div>
                  <p className="mt-4 text-slate-600">{notice.description}</p>
                  <div className="mt-4 flex flex-wrap gap-4 text-sm text-slate-500">
                    <span>Posted by {notice.postedBy?.name}</span>
                    <span>Audience: {notice.audience}</span>
                  </div>
                </article>
              ))
            ) : (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-slate-500">
                No notices available.
              </div>
            )}
          </section>
        </main>
      </div>
    </div>
  );
};

export default StudentNotices;
