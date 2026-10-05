import { useEffect, useState } from "react";
import axios from "axios";
import { CalendarDays, MapPin, Sparkles, Users } from "lucide-react";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";
import ModulePageHeader from "../components/layout/ModulePageHeader";

const StudentEvents = () => {
  const [events, setEvents] = useState([]);

  async function fetchEvents() {
    try {
      const token = sessionStorage.getItem("token");

      const res = await axios.get("/api/events", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setEvents(res.data.events);
    } catch (error) {
      console.log(error);
    }
  };

  

useEffect(() => {
    fetchEvents();
  }, []);

  return (
    <div className="flex min-h-screen bg-slate-100">
      <Sidebar />

      <div className="flex-1">
        <Navbar />

        <main className="bg-[linear-gradient(180deg,#f8fafc_0%,#f1f5f9_100%)] p-4 md:p-6 lg:p-8">
          <ModulePageHeader
            eyebrow="Events"
            title="School Events"
            subtitle="Browse upcoming school events and announcements for students."
            icon={Sparkles}
            badgeLabel="Campus news"
            badgeIcon={CalendarDays}
          />

          <section className="grid gap-6 lg:grid-cols-3">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)]">
              <div className="flex items-center gap-4">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white">
                  <Users size={20} />
                </div>
                <div>
                  <p className="text-xs uppercase tracking-[0.24em] text-slate-400">
                    Total Events
                  </p>
                  <p className="mt-2 text-3xl font-semibold text-slate-900">
                    {events.length}
                  </p>
                </div>
              </div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)]">
              <div className="flex items-center gap-4">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white">
                  <Sparkles size={20} />
                </div>
                <div>
                  <p className="text-xs uppercase tracking-[0.24em] text-slate-400">
                    Next Event
                  </p>
                  <p className="mt-2 text-3xl font-semibold text-indigo-700">
                    {events[0]?.title || "None"}
                  </p>
                </div>
              </div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)]">
              <div className="flex items-center gap-4">
                <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white">
                  <MapPin size={20} />
                </div>
                <div>
                  <p className="text-xs uppercase tracking-[0.24em] text-slate-400">
                    Location
                  </p>
                  <p className="mt-2 text-3xl font-semibold text-slate-900">
                    {events[0]?.location || "-"}
                  </p>
                </div>
              </div>
            </div>
          </section>

          <section className="mt-6 space-y-4">
            {events.length > 0 ? (
              events.map((event) => (
                <article
                  key={event._id}
                  className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)]"
                >
                  <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                    <div>
                      <div className="flex items-center gap-3">
                        <div className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white">
                          <Sparkles size={18} />
                        </div>
                        <div>
                          <h2 className="text-xl font-semibold text-slate-900">
                            {event.title}
                          </h2>
                          <p className="text-sm text-slate-500">
                            {event.eventType}
                          </p>
                        </div>
                      </div>
                      <p className="mt-4 text-slate-600">{event.description}</p>
                    </div>
                    <div className="flex flex-col gap-2 rounded-2xl bg-slate-50 px-4 py-3 text-sm text-slate-600">
                      <span className="inline-flex items-center gap-2">
                        <CalendarDays size={14} />
                        {new Date(event.eventDate).toLocaleDateString("en-GB")}
                      </span>
                      <span className="inline-flex items-center gap-2">
                        <MapPin size={14} />
                        {event.location}
                      </span>
                      <span className="inline-flex items-center gap-2">
                        <Users size={14} />
                        {event.createdBy?.name}
                      </span>
                    </div>
                  </div>
                </article>
              ))
            ) : (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-slate-500">
                No events available.
              </div>
            )}
          </section>
        </main>
      </div>
    </div>
  );
};

export default StudentEvents;
