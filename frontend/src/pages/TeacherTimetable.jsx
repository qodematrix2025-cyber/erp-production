import { useState, useEffect } from "react";
import { CalendarDays } from "lucide-react";
import axios from "axios";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";
import ModulePageHeader from "../components/layout/ModulePageHeader";

const TeacherTimetable = () => {
  const [timetable, setTimetable] = useState([]);
  const [weeklyTimetable, setWeeklyTimetable] = useState({});
  const [timeSlots, setTimeSlots] = useState([]);

  const days = [
    "Monday",
    "Tuesday",
    "Wednesday",
    "Thursday",
    "Friday",
    "Saturday",
  ];

  const fetchTeacherTimetable = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.get(
        "/api/timetable/teacher",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      setTimetable(res.data.timetable);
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
    fetchTeacherTimetable();
  }, []);

  return (
    <div className="flex min-h-screen bg-slate-100">
      <Sidebar />

      <div className="flex-1">
        <Navbar />

        <main className="bg-[linear-gradient(180deg,#f8fafc_0%,#f1f5f9_100%)] p-4 md:p-6 lg:p-8">
          <ModulePageHeader
            eyebrow="Teacher Schedule"
            title="My Timetable"
            subtitle="Review your weekly teaching schedule with class and subject details."
            icon={CalendarDays}
            badgeLabel="Weekly"
            badgeIcon={CalendarDays}
          />

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.35)]">
            <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between mb-6">
              <div>
                <h1 className="text-2xl font-semibold text-slate-900">Schedule Overview</h1>
                <p className="mt-2 text-sm text-slate-500">
                  Print or review your timetable for the current teaching week.
                </p>
              </div>
              <button
                onClick={() => window.print()}
                className="inline-flex items-center justify-center rounded-2xl bg-green-600 px-5 py-2 text-sm font-semibold text-white transition hover:bg-green-700"
              >
                Print
              </button>
            </div>

            <div className="overflow-x-auto rounded-3xl border border-slate-200">
              <table className="w-full border-collapse text-sm text-slate-700">
                <thead className="bg-slate-900 text-white">
                  <tr>
                    <th className="border px-3 py-3 text-left">Time</th>
                    {days.map((day) => (
                      <th key={day} className="border px-3 py-3 text-left">
                        {day}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {timeSlots
                    .sort((a, b) => a.startTime.localeCompare(b.startTime))
                    .map((slot) => (
                      <tr key={slot._id} className="border-b last:border-b-0 hover:bg-slate-50">
                        <td className="border px-3 py-3 font-semibold">
                          <div>{slot.slotName}</div>
                          <div className="text-xs text-slate-500">
                            {slot.startTime} - {slot.endTime}
                          </div>
                        </td>
                        {days.map((day) => (
                          <td key={day} className="border px-3 py-3 align-top">
                            {slot.type === "assembly" ? (
                              <span className="font-semibold text-blue-600">Assembly</span>
                            ) : slot.type === "lunch" ? (
                              <span className="font-semibold text-emerald-600">Lunch Break</span>
                            ) : weeklyTimetable[day]?.[slot.startTime] ? (
                              <div>
                                <p className="font-semibold text-slate-900">
                                  {weeklyTimetable[day][slot.startTime].subjectId.subjectName}
                                </p>
                                <p className="text-xs text-slate-500">
                                  {weeklyTimetable[day][slot.startTime].classId.className} - {weeklyTimetable[day][slot.startTime].classId.section}
                                </p>
                              </div>
                            ) : (
                              <span className="text-slate-400">-</span>
                            )}
                          </td>
                        ))}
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

export default TeacherTimetable;
