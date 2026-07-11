import { useEffect, useState } from "react";
import axios from "axios";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";

const TeacherEvents = () => {
  const [events, setEvents] = useState([]);

  useEffect(() => {
    fetchEvents();
  }, []);

  const fetchEvents = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.get(
        "http://localhost:5000/api/events",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setEvents(res.data.events);
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div className="flex min-h-screen">
      <Sidebar />

      <div className="flex-1">
        <Navbar />

        <div className="p-6">
          <h1 className="text-3xl font-bold mb-6">
            School Events
          </h1>

          <div className="space-y-4">
            {events.map((event) => (
              <div
                key={event._id}
                className="bg-white rounded-lg shadow p-5"
              >
                <div className="flex justify-between items-center">
                  <h2 className="text-2xl font-bold">
                    {event.title}
                  </h2>

                  <span className="bg-blue-100 text-blue-700 px-3 py-1 rounded-full text-sm">
                    {event.eventType}
                  </span>
                </div>

                <p className="text-gray-600 mt-3">
                  {event.description}
                </p>

                <div className="flex flex-wrap gap-6 mt-4 text-sm text-gray-500">
                  <p>
                    <span className="font-semibold">
                      Date:
                    </span>{" "}
                    {new Date(event.eventDate).toLocaleDateString(
                      "en-GB"
                    )}
                  </p>

                  <p>
                    <span className="font-semibold">
                      Location:
                    </span>{" "}
                    {event.location}
                  </p>

                  <p>
                    <span className="font-semibold">
                      Posted By:
                    </span>{" "}
                    {event.createdBy?.name}
                  </p>
                </div>
              </div>
            ))}

            {events.length === 0 && (
              <div className="bg-white rounded-lg shadow p-8 text-center text-gray-500">
                No events available.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default TeacherEvents;