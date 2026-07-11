import { useEffect, useState } from "react";
import axios from "axios";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";

const Events = () => {
  const [events, setEvents] = useState([]);
  const [showForm, setShowForm] = useState(false);

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    eventDate: "",
    location: "",
    eventType: "General",
  });

  const [editingEvent, setEditingEvent] = useState(null);

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.get("http://localhost:5000/api/events", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setEvents(res.data.events);
    } catch (error) {
      console.log(error);
    }
  };

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async () => {
    try {
      const token = localStorage.getItem("token");

      if (editingEvent) {
        // Update Event
        await axios.put(
          `http://localhost:5000/api/events/${editingEvent._id}`,
          formData,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          },
        );

        alert("Event updated successfully");
      } else {
        // Create Event
        await axios.post("http://localhost:5000/api/events/create", formData, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        alert("Event created successfully");
      }

      // Reset Form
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

      alert(error.response?.data?.message || "Something went wrong");
    }
  };

  const handleDelete = async (eventId) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this event?",
    );

    if (!confirmDelete) return;

    try {
      const token = localStorage.getItem("token");

      await axios.delete(`http://localhost:5000/api/events/${eventId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      alert("Event deleted successfully");

      fetchEvents();
    } catch (error) {
      console.log(error);

      alert(error.response?.data?.message || "Something went wrong");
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

  return (
    <div className="flex min-h-screen">
      <Sidebar />

      <div className="flex-1">
        <Navbar />

        <div className="p-6">
          {/* Header */}
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-3xl font-bold">Events Management</h1>

            <button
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
              className="bg-blue-600 hover:bg-blue-700 text-white px-5 py-2 rounded-lg"
            >
              {showForm ? "Cancel" : "+ Create Event"}
            </button>
          </div>

          {/* Create Event Form */}
          {showForm && (
            <div className="bg-white shadow rounded-lg p-6 mb-6">
              <h2 className="text-xl font-semibold mb-4">
                {editingEvent ? "Edit Event" : "Create Event"}
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <input
                  type="text"
                  name="title"
                  placeholder="Event Title"
                  value={formData.title}
                  onChange={handleChange}
                  className="border rounded-lg p-3"
                />

                <input
                  type="date"
                  name="eventDate"
                  value={formData.eventDate}
                  onChange={handleChange}
                  className="border rounded-lg p-3"
                />

                <select
                  name="eventType"
                  value={formData.eventType}
                  onChange={handleChange}
                  className="border rounded-lg p-3"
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
                  className="border rounded-lg p-3 md:col-span-2"
                />

                <textarea
                  name="description"
                  placeholder="Description"
                  value={formData.description}
                  onChange={handleChange}
                  rows="4"
                  className="border rounded-lg p-3 md:col-span-2"
                />
              </div>

              <button
                onClick={handleSubmit}
                className="mt-4 bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg"
              >
                {editingEvent ? "Update Event" : "Save Event"}
              </button>
            </div>
          )}

          {/* Events Table */}
          <div className="bg-white rounded-lg shadow overflow-x-auto">
            <table className="w-full">
              <thead className="bg-gray-100">
                <tr>
                  <th className="p-3 text-left">Title</th>
                  <th className="p-3 text-left">Description</th>
                  <th className="p-3 text-left">Event Type</th>
                  <th className="p-3 text-left">Event Date</th>
                  <th className="p-3 text-left">Location</th>
                  <th className="p-3 text-left">Created By</th>
                  <th className="p-3 text-left">Actions</th>
                </tr>
              </thead>

              <tbody>
                {events.map((event) => (
                  <tr key={event._id} className="border-t hover:bg-gray-50">
                    <td className="p-3">{event.title}</td>

                    <td className="p-3">{event.description}</td>

                    <td className="p-3">{event.eventType}</td>

                    <td className="p-3">
                      {new Date(event.eventDate).toLocaleDateString("en-GB")}
                    </td>
                    <td className="p-3">{event.location}</td>

                    <td className="p-3">{event.createdBy?.name}</td>

                    <td className="p-3">
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleEdit(event)}
                          className="bg-yellow-500 hover:bg-yellow-600 text-white px-4 py-1 rounded"
                        >
                          Edit
                        </button>

                        <button
                          onClick={() => handleDelete(event._id)}
                          className="bg-red-600 hover:bg-red-700 text-white px-4 py-1 rounded"
                        >
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {events.length === 0 && (
              <div className="p-8 text-center text-gray-500">
                No events found.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Events;
