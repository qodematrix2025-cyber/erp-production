import { useEffect, useState } from "react";
import axios from "axios";
import { Bell, Megaphone, Users } from "lucide-react";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";
import ModulePageHeader from "../components/layout/ModulePageHeader";

const ParentNotices = () => {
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
            eyebrow="Communications"
            title="Notice Board"
            subtitle="Stay informed with the latest school notices for your child."
            icon={Megaphone}
            badgeLabel="Announcements"
            badgeIcon={Bell}
          />

          <section className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)]">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)]">
              <div className="flex items-center gap-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white">
                  <Users size={20} />
                </div>
                <div>
                  <p className="text-xs uppercase tracking-[0.24em] text-slate-400">
                    Total Notices
                  </p>
                  <p className="mt-2 text-3xl font-semibold text-slate-900">
                    {notices.length}
                  </p>
                </div>
              </div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)]">
              <div className="flex items-center gap-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white">
                  <Bell size={20} />
                </div>
                <div>
                  <p className="text-xs uppercase tracking-[0.24em] text-slate-400">
                    Recent Update
                  </p>
                  <p className="mt-2 text-3xl font-semibold text-indigo-700">
                    {notices[0]?.title || "No notices"}
                  </p>
                </div>
              </div>
            </div>
          </section>

          <section className="mt-6 space-y-4">
            {notices.length > 0 ? (
              notices.map((notice) => (
                <div
                  key={notice._id}
                  className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)]"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <div className="flex items-center gap-3 mb-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white">
                          <Bell size={18} />
                        </div>
                        <div>
                          <h3 className="text-xl font-semibold text-slate-900">
                            {notice.title}
                          </h3>
                          <p className="text-sm text-slate-500 capitalize">
                            {notice.audience}
                          </p>
                        </div>
                      </div>
                      <p className="text-slate-600">{notice.description}</p>
                      <div className="mt-4 flex flex-wrap gap-4 text-sm text-slate-500">
                        <span>Posted by {notice.postedBy?.name}</span>
                        <span>
                          {new Date(notice.createdAt).toLocaleDateString(
                            "en-GB",
                            { day: "2-digit", month: "short", year: "numeric" },
                          )}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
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

export default ParentNotices;
