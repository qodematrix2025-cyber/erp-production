import Select from "react-select";
import { useNotification } from "../components/layout/NotificationProvider";
import {useEffect, useState} from "react";
import axios from "axios";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";
import ModulePageHeader from "../components/layout/ModulePageHeader";
import { CalendarDays } from "lucide-react";

const Timetable = () => {
  const [timetable, setTimetable] = useState([]);
  const { showToast, confirmAction } = useNotification();

  const [classes, setClasses] = useState([]);

  const [subjects, setSubjects] = useState([]);

  const [teachers, setTeachers] = useState([]);

  const [timeSlots, setTimeSlots] = useState([]);

  const [slotId, setSlotId] = useState("");

  const [classId, setClassId] = useState("");

  const [subjectId, setSubjectId] = useState("");

  const [teacherId, setTeacherId] = useState("");

  const [day, setDay] = useState("");

  const [selectedClass, setSelectedClass] = useState("");
  const [weeklyClassName, setWeeklyClassName] = useState("");

  const [weeklyTimetable, setWeeklyTimetable] = useState({});

  const [editingId, setEditingId] = useState(null);

  const [isEditing, setIsEditing] = useState(false);

  const [filteredSubjects, setFilteredSubjects] = useState([]);

  const teacherOptions = teachers.map((teacher) => ({
    value: teacher._id,
    label: `${teacher.name} (${teacher.email})`,
  }));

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

  

async function fetchSubjects() {
    try {
      const token = sessionStorage.getItem("token");

      const res = await axios.get("/api/subjects", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setSubjects(res.data);
    } catch (error) {
      console.log(error);
    }
  };

  

async function fetchTeachers() {
    try {
      const token = sessionStorage.getItem("token");

      const res = await axios.get("/api/auth/teachers", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setTeachers(res.data);
    } catch (error) {
      console.log(error);
    }
  };

  

async function fetchSlots(classId) {
    try {
      const token = sessionStorage.getItem("token");

      const res = await axios.get(
        `/api/timetable-slots?classId=${classId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      setTimeSlots(res.data.slots);
    } catch (error) {
      console.log(error);
    }
  };

  

async function fetchClassTimetable(classId) {
    try {
      const token = sessionStorage.getItem("token");

      const res = await axios.get(
        `/api/timetable/class/${classId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      setTimetable(res.data.timetable);

      organizeWeeklyTimetable(res.data.timetable);

      if (res.data.timetable.length > 0) {
        setWeeklyClassName(
          `${res.data.timetable[0].classId.className} - ${res.data.timetable[0].classId.section}`,
        );
      } else {
        setWeeklyClassName("");
      }
    } catch (error) {
      console.log(error);
    }
  };

  

useEffect(() => {
    fetchClasses();
    fetchSubjects();
    fetchTeachers();
  }, []);

  const handleAddTimetable = async () => {
    try {
      const token = sessionStorage.getItem("token");

      await axios.post(
        "/api/timetable/create",
        {
          classId,
          subjectId,
          teacherId,
          day,
          slotId,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      setSelectedClass(classId);

      fetchSlots(classId);

      fetchClassTimetable(classId);

      setClassId("");
      setSubjectId("");
      setTeacherId("");
      setDay("");
      setSlotId("");
    } catch (error) {
      showToast(error.response?.data?.message || "Something went wrong", "error");
    }
  };

  const handleDeleteTimetable = async (id) => {
    try {
      const token = sessionStorage.getItem("token");

      await axios.delete(`/api/timetable/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      fetchClassTimetable(selectedClass);
      fetchSlots(selectedClass);
    } catch (error) {
      showToast(error.response?.data?.message || "Something went wrong", "error");
    }
  };

  const handleEditTimetable = (item) => {
    setEditingId(item._id);

    setClassId(item.classId._id);

    fetchSlots(item.classId._id);

    setSubjectId(item.subjectId._id);

    setTeacherId(item.teacherId._id);

    setDay(item.day);

    const slot = timeSlots.find(
      (s) => s.startTime === item.startTime && s.endTime === item.endTime,
    );

    if (slot) {
      setSlotId(slot._id);
    }

    setIsEditing(true);
  };

  const handleUpdateTimetable = async () => {
    try {
      const token = sessionStorage.getItem("token");

      await axios.put(
        `/api/timetable/${editingId}`,
        {
          classId,
          subjectId,
          teacherId,
          day,
          slotId,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      showToast("Timetable updated successfully");

      fetchClassTimetable(classId);
      setSelectedClass(classId);

      setEditingId(null);
      setIsEditing(false);

      setClassId("");
      setSubjectId("");
      setTeacherId("");
      setDay("");
      setSlotId("");
    } catch (error) {
      showToast(error.response?.data?.message || "Something went wrong", "error");
    }
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setIsEditing(false);

    setClassId("");
    setSubjectId("");
    setTeacherId("");
    setDay("");
    setSlotId("");

    setTimeSlots([]);
  };

  const organizeWeeklyTimetable = (data) => {
    const grouped = {
      Monday: {},
      Tuesday: {},
      Wednesday: {},
      Thursday: {},
      Friday: {},
      Saturday: {},
    };

    data.forEach((item) => {
      grouped[item.day][item.startTime] = item;
    });

    setWeeklyTimetable(grouped);
  };

  const days = [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ];

  return (
    <div className="flex min-h-screen bg-slate-100">
      <Sidebar />

      <div className="flex-1">
        <Navbar />

        <main className="bg-[linear-gradient(180deg,#f8fafc_0%,#f1f5f9_100%)] p-4 md:p-6 lg:p-8">
          <ModulePageHeader
            eyebrow="Timetable"
            title="Timetable Management"
            subtitle="Add and view class timetables"
            icon={CalendarDays}
            badgeLabel="Schedule"
          />

          <section className="rounded-2xl border border-slate-200 bg-white p-5 md:p-6 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)] mb-6">
            <div className="flex items-start gap-4 mb-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white">
                <CalendarDays className="h-5 w-5" />
              </div>

              <div>
                <h2 className="text-lg font-semibold text-slate-900">
                  Add Timetable
                </h2>
                <p className="text-sm text-slate-500">
                  Add timetable entries for classes
                </p>
              </div>
            </div>

            <div className="grid gap-6 xl:grid-cols-[minmax(0,420px)_minmax(0,1fr)]">
              {/* Class */}

              <div>
                <label className="block font-semibold mb-2">Class</label>

                <select
                  value={classId}
                  onChange={(e) => {
                    const value = e.target.value;

                    setClassId(value);

                    setSubjectId("");
                    setTeacherId("");

                    if (!value) {
                      setTimeSlots([]);
                      setFilteredSubjects([]);
                      return;
                    }

                    fetchSlots(value);

                    const classSubjects = subjects.filter(
                      (subject) => subject.classId?._id === value,
                    );

                    setFilteredSubjects(classSubjects);
                  }}
                  className="rounded-xl border-slate-200 bg-slate-50 focus:ring-slate-200 border px-3 py-2 w-full"
                >
                  <option value="">Select Class</option>

                  {classes.map((item) => (
                    <option key={item._id} value={item._id}>
                      {item.className} - {item.section}
                    </option>
                  ))}
                </select>
              </div>

              {/* Subject */}
              <div>
                <label className="block font-semibold mb-2">Subject</label>

                <select
                  value={subjectId}
                  onChange={(e) => setSubjectId(e.target.value)}
                  disabled={!classId}
                  className="rounded-xl border-slate-200 bg-slate-50 focus:ring-slate-200 border px-3 py-2 w-full disabled:bg-slate-100"
                >
                  <option value="">
                    {classId ? "Select Subject" : "Select Class First"}
                  </option>

                  {filteredSubjects.map((item) => (
                    <option key={item._id} value={item._id}>
                      {item.subjectName}
                    </option>
                  ))}
                </select>
              </div>

              {/* Teacher */}
              <div>
                <label className="block font-semibold mb-2">Teacher</label>

                <Select
                  options={teacherOptions}
                  placeholder={
                    subjectId ? "Search Teacher..." : "Select Subject First"
                  }
                  value={
                    teacherOptions.find(
                      (option) => option.value === teacherId,
                    ) || null
                  }
                  onChange={(selectedOption) =>
                    setTeacherId(selectedOption?.value || "")
                  }
                  isSearchable
                  isDisabled={!subjectId}
                  className="w-full"
                />
              </div>

              {/* Day */}
              <div>
                <label className="block font-semibold mb-2">Day</label>

                <select
                  value={day}
                  onChange={(e) => setDay(e.target.value)}
                  className="rounded-xl border-slate-200 bg-slate-50 focus:ring-slate-200 border px-3 py-2 w-full"
                >
                  <option value="">Select Day</option>

                  <option>Monday</option>
                  <option>Tuesday</option>
                  <option>Wednesday</option>
                  <option>Thursday</option>
                  <option>Friday</option>
                  <option>Saturday</option>
                </select>
              </div>

              {/* Time Slot */}
              <div>
                <label className="block font-semibold mb-2">Time Slot</label>

                <select
                  value={slotId}
                  onChange={(e) => setSlotId(e.target.value)}
                  className="rounded-xl border-slate-200 bg-slate-50 focus:ring-slate-200 border px-3 py-2 w-full"
                >
                  <option value="">Select Time Slot</option>

                  {timeSlots.map((slot) => (
                    <option key={slot._id} value={slot._id}>
                      {slot.slotName} ({slot.startTime} - {slot.endTime})
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={isEditing ? handleUpdateTimetable : handleAddTimetable}
                className="bg-slate-900 hover:bg-slate-800 text-white rounded-xl px-6 py-3"
              >
                {isEditing ? "Update Timetable" : "Add Timetable"}
              </button>

              {isEditing && (
                <button
                  onClick={handleCancelEdit}
                  className="border bg-white rounded-xl px-6 py-3"
                >
                  Cancel
                </button>
              )}
            </div>
          </section>

          {/* Timetable Entries */}

          <div className="rounded-2xl border border-slate-200 bg-white p-5 md:p-6 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)] mb-8">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-5">
              <h2 className="text-lg font-semibold text-slate-900">
                Timetable Entries
              </h2>

              <div className="flex items-center gap-3">
                <label className="text-sm font-medium text-slate-900">
                  Class
                </label>

                <select
                  value={selectedClass}
                  onChange={(e) => {
                    const value = e.target.value;

                    setSelectedClass(value);

                    if (!value) {
                      setTimetable([]);
                      setWeeklyTimetable({});
                      setWeeklyClassName("");
                      setTimeSlots([]);
                      return;
                    }

                    fetchSlots(value);
                    fetchClassTimetable(value);
                  }}
                  className="rounded-xl border-slate-200 bg-slate-50 focus:ring-slate-200 border p-3 w-64"
                >
                  <option value="">Select Class</option>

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
                    <th className="p-3 text-center">Class</th>

                    <th className="p-3 text-center">Subject</th>

                    <th className="p-3 text-center">Teacher</th>

                    <th className="p-3 text-center">Day</th>

                    <th className="p-3 text-center">Start Time</th>

                    <th className="p-3 text-center">End Time</th>

                    <th className="p-3 text-center">Action</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-200">
                  {timetable.map((item) => (
                    <tr key={item._id} className="hover:bg-slate-50">
                      <td className="p-3 text-center">
                        {item.classId?.className} - {item.classId?.section}
                      </td>

                      <td className="p-3 text-center">
                        {item.subjectId?.subjectName}
                      </td>

                      <td className="p-3 text-center">
                        {item.teacherId?.name}
                      </td>

                      <td className="p-3 text-center">{item.day}</td>

                      <td className="p-3 text-center">{item.startTime}</td>

                      <td className="p-3 text-center">{item.endTime}</td>

                      <td className="p-3 text-center">
                        <button
                          onClick={() => handleEditTimetable(item)}
                          className="bg-amber-500 hover:bg-amber-600 text-white rounded-xl px-4 py-2 mr-2"
                        >
                          Edit
                        </button>

                        <button
                          onClick={() => handleDeleteTimetable(item._id)}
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
            <hr className="my-8 border-slate-200" />
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold">
                Weekly Timetable
                {weeklyClassName && (
                  <span className="text-lg text-slate-500 ml-2">
                    ({weeklyClassName})
                  </span>
                )}
              </h2>

              <button
                onClick={() => window.print()}
                className="bg-emerald-600 hover:bg-emerald-700 text-white px-5 py-2 rounded-xl"
              >
                Print
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm border border-slate-200">
                <thead className="bg-slate-50 text-slate-900">
                  <tr>
                    <th className="border p-3">Time</th>

                    {days.map((day) => (
                      <th key={day} className="border p-3">
                        {day}
                      </th>
                    ))}
                  </tr>
                </thead>

                <tbody>
                  {timeSlots.map((slot) => (
                    <tr key={slot._id} className="border-b">
                      <td className="border p-3 font-semibold text-center">
                        <div>{slot.slotName}</div>

                        <div className="text-xs text-slate-500">
                          {slot.startTime} - {slot.endTime}
                        </div>
                      </td>

                      {days.map((day) => (
                        <td key={day} className="border px-2 py-2">
                          {slot.type === "assembly" ? (
                            <span className="font-semibold text-blue-600">
                              Assembly
                            </span>
                          ) : slot.type === "lunch" ? (
                            <span className="font-semibold text-green-600">
                              Lunch Break
                            </span>
                          ) : weeklyTimetable[day]?.[slot.startTime] ? (
                            <div>
                              <p className="font-semibold">
                                {
                                  weeklyTimetable[day][slot.startTime].subjectId
                                    ?.subjectName
                                }
                              </p>

                              <p className="text-xs text-slate-500">
                                {
                                  weeklyTimetable[day][slot.startTime].teacherId
                                    ?.name
                                }
                              </p>
                            </div>
                          ) : (
                            "-"
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {selectedClass === "" && (
              <p className="text-center py-4 text-slate-500">
                Select a class to view timetable entries.
              </p>
            )}

            {selectedClass !== "" && timetable.length === 0 && (
              <p className="text-center py-4 text-slate-500">
                No timetable entries found for this class.
              </p>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};

export default Timetable;
