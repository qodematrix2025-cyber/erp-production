import { useEffect, useState } from "react";
import { Bell, Megaphone } from "lucide-react";
import axios from "axios";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";
import ModulePageHeader from "../components/layout/ModulePageHeader";

const TeacherNotices = () => {
  const [notices, setNotices] = useState([]);

  async function fetchNotices() {
    try {
      const token = sessionStorage.getItem("token");
      const res = await axios.get(
        "/api/notices",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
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
            eyebrow="Teacher Notices"
            title="Notice Board"
            subtitle="Check the latest school announcements and communications."
            icon={Megaphone}
            badgeLabel="Notices"
            badgeIcon={Bell}
          />

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.35)]">
            <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm uppercase tracking-[0.24em] text-slate-400">Updated Notices</p>
                <h2 className="mt-2 text-2xl font-semibold text-slate-900">{notices.length} announcements</h2>
              </div>
              <div className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700">
                <Bell size={16} /> Latest
              </div>
            </div>

            <div className="space-y-4">
              {notices.length > 0 ? (
                notices.map((notice) => (
                  <article key={notice._id} className="rounded-3xl border border-slate-200 bg-slate-50 p-5 shadow-sm">
                    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
                      <div>
                        <h3 className="text-xl font-semibold text-slate-900">{notice.title}</h3>
                        <p className="mt-2 text-sm text-slate-500 capitalize">{notice.audience}</p>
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
                <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-8 text-center text-slate-500">
                  No notices available.
                </div>
              )}
            </div>
          </section>
        </main>
      </div>
    </div>
  );
};

export default TeacherNotices;
