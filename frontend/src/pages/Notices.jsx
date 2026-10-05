import { useEffect, useState } from "react";
import axios from "axios";
import { Bell, ClipboardList, Megaphone, Trash2, Users } from "lucide-react";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";
import ModulePageHeader from "../components/layout/ModulePageHeader";

const Notices = () => {
  const [notices, setNotices] = useState([]);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [audience, setAudience] = useState("all");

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

  const handleCreateNotice = async () => {
    try {
      const token = sessionStorage.getItem("token");

      await axios.post(
        "/api/notices/create",
        {
          title,
          description,
          audience,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      fetchNotices();
      setTitle("");
      setDescription("");
      setAudience("all");
    } catch (error) {
      console.log(error);
    }
  };

  const handleDeleteNotice = async (id) => {
    try {
      const token = sessionStorage.getItem("token");

      await axios.delete(`/api/notices/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      fetchNotices();
    } catch (error) {
      console.log(error);
    }
  };

  const totalNotices = notices.length;
  const audienceCounts = {
    all: notices.filter((notice) => notice.audience === "all").length,
    students: notices.filter((notice) => notice.audience === "students").length,
    teachers: notices.filter((notice) => notice.audience === "teachers").length,
    parents: notices.filter((notice) => notice.audience === "parents").length,
  };

  return (
    <div className="flex min-h-screen bg-slate-100">
      <Sidebar />

      <div className="flex-1">
        <Navbar />

        <main className="bg-[linear-gradient(180deg,#f8fafc_0%,#f1f5f9_100%)] p-4 md:p-6 lg:p-8">
          <ModulePageHeader
            eyebrow="Communications"
            title="Notice Board"
            subtitle="Publish announcements and manage notices using the ERP admin interface."
            icon={Megaphone}
            badgeLabel="School notice"
            badgeIcon={Bell}
          />

          <section className="grid gap-6 xl:grid-cols-4 mt-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)]">
              <div className="flex items-center gap-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-900 text-white">
                  <ClipboardList size={20} />
                </div>
                <div>
                  <p className="text-xs uppercase tracking-[0.24em] text-slate-400">
                    Total Notices
                  </p>
                  <p className="mt-2 text-3xl font-semibold text-slate-900">
                    {totalNotices}
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)]">
              <div className="flex items-center gap-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white">
                  <Users size={20} />
                </div>
                <div>
                  <p className="text-xs uppercase tracking-[0.24em] text-slate-400">
                    Audience: All
                  </p>
                  <p className="mt-2 text-3xl font-semibold text-slate-900">
                    {audienceCounts.all}
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)]">
              <div className="flex items-center gap-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white">
                  <Users size={20} />
                </div>
                <div>
                  <p className="text-xs uppercase tracking-[0.24em] text-slate-400">
                    Teachers
                  </p>
                  <p className="mt-2 text-3xl font-semibold text-indigo-700">
                    {audienceCounts.teachers}
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)]">
              <div className="flex items-center gap-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-600 text-white">
                  <Users size={20} />
                </div>
                <div>
                  <p className="text-xs uppercase tracking-[0.24em] text-slate-400">
                    Students
                  </p>
                  <p className="mt-2 text-3xl font-semibold text-emerald-700">
                    {audienceCounts.students}
                  </p>
                </div>
              </div>
            </div>
          </section>

          <section className="mt-6 grid gap-6 lg:grid-cols-[minmax(0,420px)_minmax(0,1fr)]">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)]">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-lg font-semibold text-slate-900">
                    Create Notice
                  </h2>
                  <p className="text-sm text-slate-500">
                    Publish a new message for your selected audience.
                  </p>
                </div>
              </div>

              <div className="mt-6 space-y-4">
                <input
                  type="text"
                  placeholder="Notice Title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="w-full rounded-xl border-slate-200 bg-slate-50 focus:ring-slate-200 border p-3 text-sm text-slate-700 outline-none transition"
                />

                <select
                  value={audience}
                  onChange={(e) => setAudience(e.target.value)}
                  className="w-full rounded-xl border-slate-200 bg-slate-50 focus:ring-slate-200 border p-3 text-sm text-slate-700 outline-none transition"
                >
                  <option value="all">All</option>
                  <option value="students">Students</option>
                  <option value="teachers">Teachers</option>
                  <option value="parents">Parents</option>
                </select>

                <textarea
                  rows="4"
                  placeholder="Notice Description"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  className="w-full rounded-xl border-slate-200 bg-slate-50 focus:ring-slate-200 border p-3 text-sm text-slate-700 outline-none transition"
                />

                <button
                  onClick={handleCreateNotice}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white px-5 py-3 text-sm font-semibold transition"
                >
                  <Megaphone size={16} />
                  Create Notice
                </button>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)]">
              <div className="mb-4">
                <h2 className="text-lg font-semibold text-slate-900">
                  Notice List
                </h2>
                <p className="text-sm text-slate-500">
                  Manage existing notices and delete outdated announcements.
                </p>
              </div>

              <div className="space-y-4">
                {notices.length > 0 ? (
                  notices.map((notice) => (
                    <div
                      key={notice._id}
                      className="rounded-2xl border border-slate-200 bg-slate-50 p-5"
                    >
                      <div className="flex items-start justify-between gap-4">
                        <div>
                          <div className="flex items-center gap-3">
                            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white">
                              <Bell size={18} />
                            </div>
                            <div>
                              <h3 className="text-lg font-semibold text-slate-900">
                                {notice.title}
                              </h3>
                              <p className="text-sm text-slate-500 capitalize">
                                {notice.audience}
                              </p>
                            </div>
                          </div>

                          <p className="mt-4 text-slate-600">
                            {notice.description}
                          </p>

                          <div className="mt-4 flex flex-wrap gap-4 text-sm text-slate-500">
                            <span>Posted by {notice.postedBy?.name}</span>
                            <span>
                              {new Date(notice.createdAt).toLocaleDateString(
                                "en-GB",
                                {
                                  day: "2-digit",
                                  month: "short",
                                  year: "numeric",
                                },
                              )}
                            </span>
                          </div>
                        </div>

                        <button
                          onClick={() => handleDeleteNotice(notice._id)}
                          className="inline-flex items-center gap-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-white px-4 py-2 text-xs font-semibold transition"
                        >
                          <Trash2 size={14} />
                          Delete
                        </button>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-slate-500">
                    No notices available.
                  </div>
                )}
              </div>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
};

export default Notices;
