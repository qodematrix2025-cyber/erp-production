import { useEffect, useState } from "react";
import axios from "axios";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";

const TimeSlots = () => {
  const [classes, setClasses] = useState([]);
  const [slots, setSlots] = useState([]);

  const [classId, setClassId] = useState("");
  const [slotName, setSlotName] = useState("");
  const [startTime, setStartTime] = useState("");
  const [endTime, setEndTime] = useState("");
  const [type, setType] = useState("period");

  const [editingId, setEditingId] = useState(null);

  const [isEditing, setIsEditing] = useState(false);

  const [filterClass, setFilterClass] = useState("");

  useEffect(() => {
    fetchClasses();
    fetchSlots();
  }, []);

  const fetchClasses = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.get("http://localhost:5000/api/classes/classes", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setClasses(res.data);
    } catch (error) {
      console.log(error);
    }
  };

  const fetchSlots = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.get("http://localhost:5000/api/timetable-slots", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setSlots(res.data.slots);
    } catch (error) {
      console.log(error);
    }
  };

  const handleCreateSlot = async () => {
    try {
      const token = localStorage.getItem("token");

      await axios.post(
        "http://localhost:5000/api/timetable-slots/create",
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

      window.alert("Time slot created successfully");

      setClassId("");
      setSlotName("");
      setStartTime("");
      setEndTime("");
      setType("period");

      fetchSlots();
    } catch (error) {
      window.alert(error.response?.data?.message || "Something went wrong");
    }
  };

  const handleDeleteSlot = async (id) => {
    try {
      const token = localStorage.getItem("token");

      if (!window.confirm("Delete this time slot?")) return;

      await axios.delete(`http://localhost:5000/api/timetable-slots/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      window.alert("Time slot deleted");

      fetchSlots();
    } catch (error) {
      window.alert(error.response?.data?.message || "Something went wrong");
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
      const token = localStorage.getItem("token");

      await axios.put(
        `http://localhost:5000/api/timetable-slots/${editingId}`,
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

      window.alert("Time slot updated successfully");

      setEditingId(null);
      setIsEditing(false);

      setClassId("");
      setSlotName("");
      setStartTime("");
      setEndTime("");
      setType("period");

      fetchSlots();
    } catch (error) {
      window.alert(error.response?.data?.message || "Something went wrong");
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
        return alert("Please select a class");
      }

      const token = localStorage.getItem("token");

      await axios.post(
        "http://localhost:5000/api/timetable-slots/generate-default",
        {
          classId,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      alert("Default slots generated successfully");

      fetchSlots();
    } catch (error) {
      alert(error.response?.data?.message || "Something went wrong");
    }
  };

  const filteredSlots = filterClass
    ? slots.filter((slot) => slot.classId?._id === filterClass)
    : slots;

  return (
    <div className="flex min-h-screen">
      <Sidebar />

      <div className="flex-1">
        <Navbar />

        <div className="p-6">
          <h1 className="text-3xl font-bold mb-6">Time Slot Management</h1>

          <div className="bg-white rounded-lg shadow p-6 mb-6">
            <h2 className="text-2xl font-semibold mb-5">Create Time Slot</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="block font-semibold mb-2">Class</label>

                <select
                  value={classId}
                  onChange={(e) => setClassId(e.target.value)}
                  className="border rounded-lg p-3 w-full"
                >
                  <option value="">Select Class</option>

                  {classes.map((item) => (
                    <option key={item._id} value={item._id}>
                      {item.className} - {item.section}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block font-semibold mb-2">Slot Name</label>

                <input
                  type="text"
                  placeholder="Period 1"
                  value={slotName}
                  onChange={(e) => setSlotName(e.target.value)}
                  className="border rounded-lg p-3 w-full"
                />
              </div>

              <div>
                <label className="block font-semibold mb-2">Type</label>

                <select
                  value={type}
                  onChange={(e) => setType(e.target.value)}
                  className="border rounded-lg p-3 w-full"
                >
                  <option value="period">Period</option>
                  <option value="assembly">Assembly</option>
                  <option value="break">Break</option>
                  <option value="lunch">Lunch</option>
                </select>
              </div>

              <div>
                <label className="block font-semibold mb-2">Start Time</label>

                <input
                  type="time"
                  value={startTime}
                  onChange={(e) => setStartTime(e.target.value)}
                  className="border rounded-lg p-3 w-full"
                />
              </div>

              <div>
                <label className="block font-semibold mb-2">End Time</label>

                <input
                  type="time"
                  value={endTime}
                  onChange={(e) => setEndTime(e.target.value)}
                  className="border rounded-lg p-3 w-full"
                />
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={isEditing ? handleUpdateSlot : handleCreateSlot}
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-lg"
              >
                {isEditing ? "Update Time Slot" : "Create Time Slot"}
              </button>

              {isEditing && (
                <button
                  onClick={handleCancelEdit}
                  className="bg-gray-500 hover:bg-gray-600 text-white px-6 py-3 rounded-lg"
                >
                  Cancel
                </button>
              )}

              <button
                onClick={handleGenerateDefaultSlots}
                className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg"
              >
                Generate Default Slots
              </button>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex justify-between items-center mb-5">
              <h2 className="text-2xl font-semibold">Time Slots</h2>

              <div className="flex items-center gap-3">
                <label className="font-medium">Class</label>

                <select
                  value={filterClass}
                  onChange={(e) => setFilterClass(e.target.value)}
                  className="border rounded-lg p-2 w-56"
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
              <table className="w-full">
                <thead className="bg-gray-100">
                  <tr>
                    <th className="p-3 text-center">Class</th>
                    <th className="p-3 text-center">Slot</th>
                    <th className="p-3 text-center">Type</th>
                    <th className="p-3 text-center">Start</th>
                    <th className="p-3 text-center">End</th>
                    <th className="p-3 text-center">Action</th>
                  </tr>
                </thead>

                <tbody>
                  {filteredSlots.map((slot) => (
                    <tr key={slot._id} className="border-b hover:bg-gray-50">
                      <td className="p-3 text-center">
                        {slot.classId?.className} - {slot.classId?.section}
                      </td>

                      <td className="p-3 text-center">{slot.slotName}</td>

                      <td className="p-3 text-center capitalize">
                        {slot.type}
                      </td>

                      <td className="p-3 text-center">{slot.startTime}</td>

                      <td className="p-3 text-center">{slot.endTime}</td>

                      <td className="p-3 text-center">
                        <button
                          onClick={() => handleEdit(slot)}
                          className="bg-yellow-500 hover:bg-yellow-600 text-white px-4 py-2 rounded mr-2"
                        >
                          Edit
                        </button>

                        <button
                          onClick={() => handleDeleteSlot(slot._id)}
                          className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TimeSlots;
