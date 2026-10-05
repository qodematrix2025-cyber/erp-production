import {useEffect, useState} from "react";
import { useNotification } from "../components/layout/NotificationProvider";
import axios from "axios";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";
import ModulePageHeader from "../components/layout/ModulePageHeader";
import { Clock } from "lucide-react";

const TimeSlots = () => {
  const [classes, setClasses] = useState([]);
  const { showToast, confirmAction } = useNotification();
  const [slots, setSlots] = useState([]);

  const [classId, setClassId] = useState("");
  const [slotName, setSlotName] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [type, setType] = useState("period");

  const [editingId, setEditingId] = useState(null);

  const [isEditing, setIsEditing] = useState(false);

  const [filterClass, setFilterClass] = useState("");

  async function fetchClasses() {
    try {
      const token = sessionStorage.getItem("token");

      const res = await axios.get("/api/classes/classes", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setClasses(res.data);
    } catch (error) {
      console.log(error);
    }
  };

  

async function fetchSlots() {
    try {
      const token = sessionStorage.getItem("token");

      const res = await axios.get("/api/timetable-slots", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setSlots(res.data.slots);
    } catch (error) {
      console.log(error);
    }
  };

  

useEffect(() => {
    fetchClasses();
    fetchSlots();
  }, []);

  const handleCreateSlot = async () => {
    try {
      const token = sessionStorage.getItem("token");

      await axios.post(
        "/api/timetable-slots/create",
        {
          classId,
          slotName,
          startTime,
          endTime,
          type,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      showToast("Time slot created successfully");

      setClassId("");
      setSlotName("");
      setStartTime("");
      setEndTime("");
      setType("period");

      fetchSlots();
    } catch (error) {
      showToast(error.response?.data?.message || "Something went wrong", "error");
    }
  };

  const handleDeleteSlot = async (id) => {
    try {
      const token = sessionStorage.getItem("token");

      const confirmed = await confirmAction("Confirm action", "Delete this time slot?");
      if (!confirmed) return;

      await axios.delete(`/api/timetable-slots/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      showToast("Time slot deleted");

      fetchSlots();
    } catch (error) {
      showToast(error.response?.data?.message || "Something went wrong", "error");
    }
  };

  const handleEdit = (slot) => {
    setEditingId(slot._id);

    setClassId(slot.classId._id);

    setSlotName(slot.slotName);

    setStartTime(slot.startTime);

    setEndTime(slot.endTime);

    setType(slot.type);

    setIsEditing(true);
  };

  const handleUpdateSlot = async () => {
    try {
      const token = sessionStorage.getItem("token");

      await axios.put(
        `/api/timetable-slots/${editingId}`,
        {
          slotName,
          startTime,
          endTime,
          type,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      showToast("Time slot updated successfully");

      setEditingId(null);
      setIsEditing(false);

      setClassId("");
      setSlotName("");
      setStartTime("");
      setEndTime("");
      setType("period");

      fetchSlots();
    } catch (error) {
      showToast(error.response?.data?.message || "Something went wrong", "error");
    }
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setIsEditing(false);

    setClassId("");
    setSlotName("");
    setStartTime("");
    setEndTime("");
    setType("period");
  };

  const handleGenerateDefaultSlots = async () => {
    try {
      if (!classId) {
        return showToast("Please select a class", "error");
      }

      const token = sessionStorage.getItem("token");

      await axios.post(
        "/api/timetable-slots/generate-default",
        {
          classId,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      showToast("Default slots generated successfully");

      fetchSlots();
    } catch (error) {
      showToast(error.response?.data?.message || "Something went wrong", "error");
    }
  };

  const filteredSlots = filterClass
    ? slots.filter((slot) => slot.classId?._id === filterClass)
    : slots;
  return (
    <div className="flex min-h-screen bg-slate-100">
      <Sidebar />

      <div className="flex-1">
        <Navbar />

        <main className="bg-[linear-gradient(180deg,#f8fafc_0%,#f1f5f9_100%)] p-4 md:p-6 lg:p-8">
          <ModulePageHeader
            eyebrow="Timetable"
            title="Time Slot Management"
            subtitle="Manage time slots for classes"
            icon={Clock}
            badgeLabel="Slots"
          />

          <section className="rounded-2xl border border-slate-200 bg-white p-5 md:p-6 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)] mb-6">
            <div className="flex items-start gap-4 mb-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white">
                <Clock className="h-5 w-5" />
              </div>

              <div>
                <h2 className="text-lg font-semibold text-slate-900">Create Time Slot</h2>
                <p className="text-sm text-slate-500">Add a time slot for a specific class</p>
              </div>
            </div>

            <div className="grid gap-6 xl:grid-cols-[minmax(0,420px)_minmax(0,1fr)]">
              <div>
                <label className="block text-sm font-medium text-slate-900 mb-2">Class</label>

                <select
                  value={classId}
                  onChange={(e) => setClassId(e.target.value)}
                  className="rounded-xl border-slate-200 bg-slate-50 focus:ring-slate-200 border p-3 w-full"
                >
                  <option value="">Select Class</option>

                  {classes.map((item) => (
                    <option key={item._id} value={item._id}>
                      {item.className} - {item.section}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid gap-4">
                <div>
                  <label className="block text-sm font-medium text-slate-900 mb-2">Slot Name</label>

                  <input
                    type="text"
                    placeholder="Period 1"
                    value={slotName}
                    onChange={(e) => setSlotName(e.target.value)}
                    className="rounded-xl border-slate-200 bg-slate-50 focus:ring-slate-200 border p-3 w-full"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-900 mb-2">Type</label>

                  <select
                    value={type}
                    onChange={(e) => setType(e.target.value)}
                    className="rounded-xl border-slate-200 bg-slate-50 focus:ring-slate-200 border p-3 w-full"
                  >
                    <option value="period">Period</option>
                    <option value="assembly">Assembly</option>
                    <option value="break">Break</option>
                    <option value="lunch">Lunch</option>
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-slate-900 mb-2">Start Time</label>

                    <input
                      type="time"
                      value={startTime}
                      onChange={(e) => setStartTime(e.target.value)}
                      className="rounded-xl border-slate-200 bg-slate-50 focus:ring-slate-200 border p-3 w-full"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-slate-900 mb-2">End Time</label>

                    <input
                      type="time"
                      value={endTime}
                      onChange={(e) => setEndTime(e.target.value)}
                      className="rounded-xl border-slate-200 bg-slate-50 focus:ring-slate-200 border p-3 w-full"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={isEditing ? handleUpdateSlot : handleCreateSlot}
                className="bg-slate-900 hover:bg-slate-800 text-white rounded-xl px-6 py-3 transition"
              >
                {isEditing ? "Update Time Slot" : "Create Time Slot"}
              </button>

              {isEditing && (
                <button
                  onClick={handleCancelEdit}
                  className="border bg-white rounded-xl px-6 py-3"
                >
                  Cancel
                </button>
              )}

              <button
                onClick={handleGenerateDefaultSlots}
                className="bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl px-6 py-3"
              >
                Generate Default Slots
              </button>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 md:p-6 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)]">
            <div className="flex items-start justify-between mb-5">
              <div className="flex items-center gap-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white">
                  <Clock className="h-5 w-5" />
                </div>

                <div>
                  <h2 className="text-lg font-semibold text-slate-900">Time Slots</h2>
                  <p className="text-sm text-slate-500">List of slots across classes</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <label className="text-sm font-medium text-slate-900">Class</label>

                <select
                  value={filterClass}
                  onChange={(e) => setFilterClass(e.target.value)}
                  className="rounded-xl border-slate-200 bg-slate-50 focus:ring-slate-200 border px-3 py-2 w-56"
                >
                  <option value="">All Classes</option>

                  {classes.map((item) => (
                    <option key={item._id} value={item._id}>
                      {item.className} - {item.section}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="p-3 text-center text-sm font-medium text-slate-900">Class</th>
                    <th className="p-3 text-center text-sm font-medium text-slate-900">Slot</th>
                    <th className="p-3 text-center text-sm font-medium text-slate-900">Type</th>
                    <th className="p-3 text-center text-sm font-medium text-slate-900">Start</th>
                    <th className="p-3 text-center text-sm font-medium text-slate-900">End</th>
                    <th className="p-3 text-center text-sm font-medium text-slate-900">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-200">
                  {filteredSlots.map((slot) => (
                    <tr key={slot._id} className="hover:bg-slate-50">
                      <td className="p-3 text-center text-slate-600">
                        {slot.classId?.className} - {slot.classId?.section}
                      </td>

                      <td className="p-3 text-center text-slate-600">{slot.slotName}</td>

                      <td className="p-3 text-center text-slate-600 capitalize">{slot.type}</td>

                      <td className="p-3 text-center text-slate-600">{slot.startTime}</td>

                      <td className="p-3 text-center text-slate-600">{slot.endTime}</td>

                      <td className="p-3 text-center">
                        <button
                          onClick={() => handleEdit(slot)}
                          className="bg-amber-500 hover:bg-amber-600 text-white rounded-xl px-4 py-2 mr-2"
                        >
                          Edit
                        </button>

                        <button
                          onClick={() => handleDeleteSlot(slot._id)}
                          className="bg-rose-600 hover:bg-rose-700 text-white rounded-xl px-4 py-2"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
};

export default TimeSlots;



