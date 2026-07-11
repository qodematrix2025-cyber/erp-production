import { useState, useEffect } from "react";
import axios from "axios";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";

const ParentTimetable = () => {
  const [timetable, setTimetable] = useState([]);

  const [weeklyTimetable, setWeeklyTimetable] = useState({});
  const [timeSlots, setTimeSlots] = useState([]);
  const [studentInfo, setStudentInfo] = useState({});

  const days = [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ];

  const fetchParentTimetable = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.get(
        "http://localhost:5000/api/timetable/parent",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      setTimetable(res.data.timetable);
      setStudentInfo(res.data.student);

      setTimeSlots(res.data.slots);

      organizeWeeklyTimetable(res.data.timetable);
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
      if (!item.slotId) return;

      grouped[item.day][item.slotId.startTime] = item;
    });

    setWeeklyTimetable(grouped);
  };

  useEffect(() => {
    fetchParentTimetable();
  }, []);

  return (
    <div className="flex min-h-screen">
      <Sidebar />

      <div className="flex-1">
        <Navbar />

        <div className="p-6">
          <div className="bg-white rounded-lg shadow p-6">
            <div className="flex justify-between items-center mb-4">
              <h1 className="text-3xl font-bold">Child's Timetable</h1>

              <button
                onClick={() => window.print()}
                className="bg-green-600 hover:bg-green-700 text-white px-5 py-2 rounded-lg"
              >
                Print
              </button>
            </div>

            <div className="mb-6 text-gray-700">
              <p>
                <span className="font-semibold">Student:</span>{" "}
                {studentInfo.name}
              </p>

              <p>
                <span className="font-semibold">Class:</span>{" "}
                {studentInfo.className} - {studentInfo.section}
              </p>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full border border-gray-300">
                <thead className="bg-indigo-600 text-white">
                  <tr>
                    <th className="border px-2 py-3">Time</th>

                    {days.map((day) => (
                      <th key={day} className="border px-2 py-3">
                        {day}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {timeSlots.map((slot) => (
                    <tr key={slot._id} className="border px-2 py-3">
                      <td className="border px-2 py-3 font-semibold text-center">
                        <div>{slot.slotName}</div>

                        <div className="text-xs text-gray-500">
                          {slot.startTime} - {slot.endTime}
                        </div>
                      </td>
                      {slot.type === "assembly" ? (
                        <td
                          colSpan={6}
                          className="border text-center align-middle font-semibold text-blue-600"
                        >
                          Assembly
                        </td>
                      ) : slot.type === "lunch" ? (
                        <td
                          colSpan={6}
                          className="border text-center align-middle font-semibold text-green-600"
                        >
                          Lunch Break
                        </td>
                      ) : (
                        days.map((day) => (
                          <td
                            key={day}
                            className="border px-2 py-3 text-center align-middle"
                          >
                            {weeklyTimetable[day]?.[slot.startTime] ? (
                              <div>
                                <p className="font-bold">
                                  {
                                    weeklyTimetable[day][slot.startTime]
                                      .subjectId.subjectName
                                  }
                                </p>

                                <p className="text-xs text-gray-500">
                                  {
                                    weeklyTimetable[day][slot.startTime]
                                      .teacherId.name
                                  }
                                </p>
                              </div>
                            ) : (
                              <span className="text-gray-300">-</span>
                            )}
                          </td>
                        ))
                      )}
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

export default ParentTimetable;
