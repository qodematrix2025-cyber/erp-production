import { useState, useEffect } from "react";
import axios from "axios";
import { CalendarDays, Clock4, Printer, Users } from "lucide-react";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";
import ModulePageHeader from "../components/layout/ModulePageHeader";

const StudentTimetable = () => {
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

  const fetchStudentTimetable = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.get(
        "/api/timetable/student",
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
    fetchStudentTimetable();
  }, []);

  return (
    <div className="flex min-h-screen bg-slate-100">
      <Sidebar />

      <div className="flex-1">
        <Navbar />

        <main className="bg-[linear-gradient(180deg,#f8fafc_0%,#f1f5f9_100%)] p-4 md:p-6 lg:p-8">
          <ModulePageHeader
            eyebrow="Schedule"
            title="My Timetable"
            subtitle="See your weekly class schedule with teacher and subject details."
            icon={CalendarDays}
            badgeLabel="Weekly view"
            badgeIcon={Clock4}
          />

          <section className="grid gap-6 xl:grid-cols-[minmax(0,320px)_minmax(0,1fr)]">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)]">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.24em] text-slate-400">
                    Total Slots
                  </p>
                  <p className="mt-2 text-3xl font-semibold text-slate-900">
                    {timeSlots.length}
                  </p>
                </div>
                <div className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-900 text-white">
                  <Users size={20} />
                </div>
              </div>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)]">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="text-xs uppercase tracking-[0.24em] text-slate-400">
                    Next Action
                  </p>
                  <p className="mt-2 text-3xl font-semibold text-slate-900">
                    Review today’s classes
                  </p>
                </div>
                <button
                  onClick={() => window.print()}
                  className="inline-flex items-center gap-2 rounded-full bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition duration-200 hover:bg-slate-800"
                >
                  <Printer size={16} />
                  Print
                </button>
              </div>
            </div>
          </section>

          <section className="mt-6 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)]">
            <div className="border-b border-slate-200 px-4 py-4 md:px-5">
              <h2 className="text-lg font-semibold text-slate-900">
                Weekly Timetable
              </h2>
            </div>
            <div className="overflow-x-auto">
              <table className="min-w-full text-left text-sm">
                <thead className="bg-slate-50 text-slate-600">
                  <tr>
                    <th className="px-4 py-3 font-semibold">Time</th>
                    {days.map((day) => (
                      <th key={day} className="px-4 py-3 font-semibold">
                        {day}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="bg-white">
                  {timeSlots.map((slot) => (
                    <tr
                      key={slot._id}
                      className="border-t transition duration-200 hover:bg-slate-50/80"
                    >
                      <td className="px-4 py-3 font-semibold text-slate-900 text-center">
                        <div>{slot.slotName}</div>
                        <div className="text-xs text-slate-500">
                          {slot.startTime} - {slot.endTime}
                        </div>
                      </td>
                      {slot.type === "assembly" ? (
                        <td
                          colSpan={6}
                          className="px-4 py-5 text-center text-blue-600 font-semibold"
                        >
                          Assembly
                        </td>
                      ) : slot.type === "lunch" ? (
                        <td
                          colSpan={6}
                          className="px-4 py-5 text-center text-emerald-600 font-semibold"
                        >
                          Lunch Break
                        </td>
                      ) : (
                        days.map((day) => (
                          <td
                            key={day}
                            className="px-4 py-3 text-center text-slate-700"
                          >
                            {weeklyTimetable[day]?.[slot.startTime] ? (
                              <div>
                                <p className="font-semibold">
                                  {
                                    weeklyTimetable[day][slot.startTime]
                                      .subjectId.subjectName
                                  }
                                </p>
                                <p className="text-xs text-slate-500">
                                  {
                                    weeklyTimetable[day][slot.startTime]
                                      .teacherId.name
                                  }
                                </p>
                              </div>
                            ) : (
                              <span className="text-slate-300">-</span>
                            )}
                          </td>
                        ))
                      )}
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

export default StudentTimetable;
