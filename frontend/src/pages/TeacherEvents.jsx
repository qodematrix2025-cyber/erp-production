import { useEffect, useState } from "react";
import { CalendarDays } from "lucide-react";
import axios from "axios";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";
import ModulePageHeader from "../components/layout/ModulePageHeader";

const TeacherEvents = () => {
  const [events, setEvents] = useState([]);

  async function fetchEvents() {
    try {
      const token = sessionStorage.getItem("token");
      const res = await axios.get(
        "/api/events",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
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
            eyebrow="Teacher Events"
            title="School Events"
            subtitle="Stay updated with campus events, notices, and activities."
            icon={CalendarDays}
            badgeLabel="Upcoming"
            badgeIcon={CalendarDays}
          />

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.35)]">
            <div className="space-y-4">
              {events.map((event) => (
                <article key={event._id} className="rounded-3xl border border-slate-200 bg-slate-50 p-5 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md">
                  <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                    <div>
                      <h2 className="text-2xl font-semibold text-slate-900">{event.title}</h2>
                      <p className="mt-1 text-sm text-slate-500">{event.eventType}</p>
                    </div>
                    <span className="rounded-full bg-blue-100 px-3 py-1 text-sm font-semibold text-blue-700">{event.eventType}</span>
                  </div>
                  <p className="mt-4 text-slate-600">{event.description}</p>
                  <div className="mt-4 grid gap-3 sm:grid-cols-3 text-sm text-slate-500">
                    <div>
                      <span className="font-semibold text-slate-700">Date:</span> {new Date(event.eventDate).toLocaleDateString("en-GB")}
                    </div>
                    <div>
                      <span className="font-semibold text-slate-700">Location:</span> {event.location}
                    </div>
                    <div>
                      <span className="font-semibold text-slate-700">Posted By:</span> {event.createdBy?.name}
                    </div>
                  </div>
                </article>
              ))}
              {events.length === 0 && (
                <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-8 text-center text-slate-500">
                  No events available.
                </div>
              )}
            </div>
          </section>
        </main>
      </div>
    </div>
  );
};

export default TeacherEvents;
