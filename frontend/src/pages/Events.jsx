import {useEffect, useState} from "react";
import axios from "axios";
import { useNotification } from "../components/layout/NotificationProvider";
import { CalendarDays, PlusCircle, Pencil, Trash2, Sparkles } from "lucide-react";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";
import ModulePageHeader from "../components/layout/ModulePageHeader";

const Events = () => {
  const [events, setEvents] = useState([]);
  const { showToast, confirmAction } = useNotification();
  const [showForm, setShowForm] = useState(false);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    eventDate: "",
    location: "",
    eventType: "General",
  });

  const [editingEvent, setEditingEvent] = useState(null);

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

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async () => {
    try {
      const token = sessionStorage.getItem("token");

      if (editingEvent) {
        await axios.put(
          `/api/events/${editingEvent._id}`,
          formData,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        showToast("Event updated successfully");
      } else {
        await axios.post("/api/events/create", formData, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        showToast("Event created successfully");
      }

      setFormData({
        title: "",
        description: "",
        eventDate: "",
        location: "",
        eventType: "General",
      });
      setEditingEvent(null);
      setShowForm(false);

      fetchEvents();
    } catch (error) {
      console.log(error);

      showToast(error.response?.data?.message || "Something went wrong", "error");
    }
  };

  const handleDelete = async (eventId) => {
    const confirmed = await confirmAction("Confirm action", "Are you sure you want to delete this event?");
    if (!confirmed) return;

    try {
      const token = sessionStorage.getItem("token");

      await axios.delete(`/api/events/${eventId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      showToast("Event deleted successfully");
      fetchEvents();
    } catch (error) {
      console.log(error);
      showToast(error.response?.data?.message || "Something went wrong", "error");
    }
  };

  const handleEdit = (event) => {
    setEditingEvent(event);
    setFormData({
      title: event.title,
      description: event.description,
      eventDate: event.eventDate.split("T")[0],
      location: event.location,
      eventType: event.eventType,
    });
    setShowForm(true);
  };

  const upcomingEvents = events.filter(
    (event) => event.eventDate && new Date(event.eventDate) >= new Date(),
  ).length;

  return (
    <div className="flex min-h-screen bg-slate-100">
      <Sidebar />

      <div className="flex-1">
        <Navbar />

        <main className="bg-[linear-gradient(180deg,#f8fafc_0%,#f1f5f9_100%)] p-4 md:p-6 lg:p-8">
          <ModulePageHeader
            eyebrow="Events"
            title="Events Management"
            subtitle="Create, update, and manage school events with the ERP admin experience."
            icon={Sparkles}
            badgeLabel="Event planner"
            badgeIcon={CalendarDays}
          />

          <section className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-cyan-100 bg-linear-to-br from-cyan-50 via-white to-sky-50 p-5 shadow-[0_18px_40px_-24px_rgba(14,116,144,0.3)]">
              <div className="flex items-center gap-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-linear-to-br from-cyan-500 to-sky-600 text-white shadow-lg shadow-cyan-200">
                  <Sparkles size={20} />
                </div>
                <div>
                  <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Total events</p>
                  <p className="mt-2 text-3xl font-semibold text-slate-900">{events.length}</p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-indigo-100 bg-linear-to-br from-indigo-50 via-white to-violet-50 p-5 shadow-[0_18px_40px_-24px_rgba(79,70,229,0.25)]">
              <div className="flex items-center gap-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-linear-to-br from-indigo-500 to-violet-600 text-white shadow-lg shadow-indigo-200">
                  <CalendarDays size={20} />
                </div>
                <div>
                  <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Upcoming events</p>
                  <p className="mt-2 text-3xl font-semibold text-sky-600">{upcomingEvents}</p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-amber-100 bg-linear-to-br from-amber-50 via-white to-orange-50 p-5 shadow-[0_18px_40px_-24px_rgba(217,119,6,0.25)]">
              <div className="flex items-center gap-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-linear-to-br from-amber-500 to-orange-500 text-white shadow-lg shadow-amber-200">
                  <PlusCircle size={20} />
                </div>
                <div>
                  <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Action</p>
                  <p className="mt-2 text-3xl font-semibold text-emerald-600">{showForm ? "Editing" : "Create"}</p>
                </div>
              </div>
            </div>
          </section>

          <section className="mt-6 grid gap-6 lg:grid-cols-[minmax(320px,0.8fr)_minmax(0,1.2fr)]">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)] md:p-6">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-lg font-semibold text-slate-900">Event Form</h2>
                  <p className="text-sm text-slate-500">Create or edit a school event.</p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setShowForm(!showForm);
                    if (showForm) {
                      setEditingEvent(null);
                      setFormData({
                        title: "",
                        description: "",
                        eventDate: "",
                        location: "",
                        eventType: "General",
                      });
                    }
                  }}
                  className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition duration-200 hover:bg-slate-800"
                >
                  <PlusCircle size={16} />
                  {showForm ? "Cancel" : "Create Event"}
                </button>
              </div>

              {showForm ? (
                <div className="mt-6 space-y-4">
                  <div className="grid gap-4 sm:grid-cols-2">
                    <input
                      type="text"
                      name="title"
                      placeholder="Event Title"
                      value={formData.title}
                      onChange={handleChange}
                      className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 outline-none transition duration-200 focus:border-slate-300 focus:bg-white focus:ring-4 focus:ring-slate-200"
                    />

                    <input
                      type="date"
                      name="eventDate"
                      value={formData.eventDate}
                      onChange={handleChange}
                      className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 outline-none transition duration-200 focus:border-slate-300 focus:bg-white focus:ring-4 focus:ring-slate-200"
                    />
                  </div>

                  <select
                    name="eventType"
                    value={formData.eventType}
                    onChange={handleChange}
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 outline-none transition duration-200 focus:border-slate-300 focus:bg-white focus:ring-4 focus:ring-slate-200"
                  >
                    <option value="General">General</option>
                    <option value="Holiday">Holiday</option>
                    <option value="Sports">Sports</option>
                    <option value="Cultural">Cultural</option>
                    <option value="Meeting">Meeting</option>
                    <option value="Exam">Exam</option>
                  </select>

                  <input
                    type="text"
                    name="location"
                    placeholder="Location"
                    value={formData.location}
                    onChange={handleChange}
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 outline-none transition duration-200 focus:border-slate-300 focus:bg-white focus:ring-4 focus:ring-slate-200"
                  />

                  <textarea
                    name="description"
                    placeholder="Description"
                    value={formData.description}
                    onChange={handleChange}
                    rows="4"
                    className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-sm text-slate-700 outline-none transition duration-200 focus:border-slate-300 focus:bg-white focus:ring-4 focus:ring-slate-200"
                  />

                  <button
                    onClick={handleSubmit}
                    className="inline-flex items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-5 py-3 text-sm font-semibold text-white shadow-[0_10px_30px_-18px_rgba(16,185,129,0.8)] transition duration-200 hover:bg-emerald-700"
                  >
                    <Pencil size={16} />
                    {editingEvent ? "Update Event" : "Save Event"}
                  </button>
                </div>
              ) : (
                <div className="mt-6 rounded-2xl border border-dashed border-slate-300 bg-slate-50 p-6 text-sm text-slate-500">
                  Select Create Event to add a new event or edit an existing one.
                </div>
              )}
            </div>

            <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)] md:p-6">
              <div className="mb-4">
                <h2 className="text-lg font-semibold text-slate-900">Event List</h2>
                <p className="text-sm text-slate-500">Edit or delete events created for the school calendar.</p>
              </div>

              <div className="overflow-x-auto">
                <table className="min-w-190 text-left text-sm">
                  <thead className="bg-slate-50 text-slate-600">
                    <tr>
                      <th className="px-4 py-3 font-semibold">Title</th>
                      <th className="px-4 py-3 font-semibold">Type</th>
                      <th className="px-4 py-3 font-semibold">Date</th>
                      <th className="px-4 py-3 font-semibold">Location</th>
                      <th className="px-4 py-3 font-semibold">Created By</th>
                      <th className="px-4 py-3 font-semibold">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200 bg-white">
                    {events.length > 0 ? (
                      events.map((event) => (
                        <tr key={event._id} className="transition duration-200 hover:bg-slate-50/80">
                          <td className="px-4 py-3 text-slate-900 font-semibold">{event.title}</td>
                          <td className="px-4 py-3 text-slate-600">{event.eventType}</td>
                          <td className="px-4 py-3 text-slate-600">{new Date(event.eventDate).toLocaleDateString("en-GB")}</td>
                          <td className="px-4 py-3 text-slate-600">{event.location}</td>
                          <td className="px-4 py-3 text-slate-600">{event.createdBy?.name}</td>
                          <td className="px-4 py-3">
                            <div className="flex flex-nowrap gap-2">
                              <button
                                type="button"
                                onClick={() => handleEdit(event)}
                                className="inline-flex items-center gap-2 rounded-2xl bg-amber-500 px-3 py-2 text-xs font-semibold text-white transition duration-200 hover:bg-amber-600"
                              >
                                <Pencil size={14} />
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDelete(event._id)}
                                className="inline-flex items-center gap-2 rounded-2xl bg-rose-600 px-3 py-2 text-xs font-semibold text-white transition duration-200 hover:bg-rose-700"
                              >
                                <Trash2 size={14} />
                                Delete
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="6" className="px-4 py-10 text-center text-slate-500">
                          No events found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
};

export default Events;
