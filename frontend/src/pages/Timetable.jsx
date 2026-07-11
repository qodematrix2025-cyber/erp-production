import Select from "react-select";
import { useEffect, useState } from "react";
import axios from "axios";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";

const Timetable = () => {
  const [timetable, setTimetable] = useState([]);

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

  useEffect(() => {
    fetchClasses();
    fetchSubjects();
    fetchTeachers();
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

  const fetchSubjects = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.get("http://localhost:5000/api/subjects", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setSubjects(res.data);
    } catch (error) {
      console.log(error);
    }
  };

  const fetchTeachers = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.get("http://localhost:5000/api/auth/teachers", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setTeachers(res.data);
    } catch (error) {
      console.log(error);
    }
  };

  const fetchSlots = async (classId) => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.get(
        `http://localhost:5000/api/timetable-slots?classId=${classId}`,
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

  const handleAddTimetable = async () => {
    try {
      const token = localStorage.getItem("token");

      await axios.post(
        "http://localhost:5000/api/timetable/create",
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
      alert(error.response?.data?.message || "Something went wrong");
    }
  };

  const handleDeleteTimetable = async (id) => {
    try {
      const token = localStorage.getItem("token");

      await axios.delete(`http://localhost:5000/api/timetable/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      fetchClassTimetable(selectedClass);
      fetchSlots(selectedClass);
    } catch (error) {
      alert(error.response?.data?.message || "Something went wrong");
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
      const token = localStorage.getItem("token");

      await axios.put(
        `http://localhost:5000/api/timetable/${editingId}`,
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

      alert("Timetable updated successfully");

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
      alert(error.response?.data?.message || "Something went wrong");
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

  const fetchClassTimetable = async (classId) => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.get(
        `http://localhost:5000/api/timetable/class/${classId}`,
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
    <div className="flex min-h-screen">
      <Sidebar />

      <div className="flex-1">
        <Navbar />

        <div className="p-6">
          <h1 className="text-3xl font-bold mb-6">Timetable Management</h1>

          {/* Form */}
          <div className="bg-white rounded-lg shadow p-6 mb-6">
            <h2 className="text-2xl font-semibold mb-5">Add Timetable</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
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

              {/* Subject */}

              <div>
                <label className="block font-semibold mb-2">Subject</label>

                <select
                  value={subjectId}
                  onChange={(e) => setSubjectId(e.target.value)}
                  disabled={!classId}
                  className="border rounded-lg p-3 w-full disabled:bg-gray-100"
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
                {classId && filteredSubjects.length === 0 && (
                  <p className="text-red-500 text-sm mt-2">
                    No subjects available for this class.
                  </p>
                )}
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
                  className="border rounded-lg p-3 w-full"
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
              <div>
                <label className="block font-semibold mb-2">Time Slot</label>

                <select
                  value={slotId}
                  onChange={(e) => setSlotId(e.target.value)}
                  className="border rounded-lg p-3 w-full"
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
                className="bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-lg"
              >
                {isEditing ? "Update Timetable" : "Add Timetable"}
              </button>

              {isEditing && (
                <button
                  onClick={handleCancelEdit}
                  className="bg-gray-500 hover:bg-gray-600 text-white px-6 py-3 rounded-lg"
                >
                  Cancel
                </button>
              )}
            </div>
          </div>

          {/* Timetable Entries */}

          <div className="bg-white rounded-lg shadow p-6 mb-8">
            <div className="flex flex-col md:flex-row md:items-center md:justify-between mb-5">
              <h2 className="text-2xl font-semibold">Timetable Entries</h2>

              <div className="flex items-center gap-3">
                <label className="font-medium">Class</label>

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
                  className="border rounded-lg p-3 w-64"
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
              <table className="w-full">
                <thead className="bg-gray-100">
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

                <tbody>
                  {timetable.map((item) => (
                    <tr key={item._id} className="border-b hover:bg-gray-50">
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
                          className="bg-yellow-500 hover:bg-yellow-600 text-white px-4 py-2 rounded mr-2"
                        >
                          Edit
                        </button>

                        <button
                          onClick={() => handleDeleteTimetable(item._id)}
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
            <hr className="my-8 border-gray-200" />
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold">
                Weekly Timetable
                {weeklyClassName && (
                  <span className="text-lg text-gray-500 ml-2">
                    ({weeklyClassName})
                  </span>
                )}
              </h2>

              <button
                onClick={() => window.print()}
                className="bg-green-600 hover:bg-green-700 text-white px-5 py-2 rounded-lg"
              >
                Print
              </button>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full border border-gray-300">
                <thead className="bg-indigo-600 text-white">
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

                        <div className="text-xs text-gray-500">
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

                              <p className="text-xs text-gray-500">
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
              <p className="text-center py-4 text-gray-500">
                Select a class to view timetable entries.
              </p>
            )}

            {selectedClass !== "" && timetable.length === 0 && (
              <p className="text-center py-4 text-gray-500">
                No timetable entries found for this class.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Timetable;
