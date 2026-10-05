import Select from "react-select";
import { useEffect, useState } from "react";
import { Users, CalendarDays, MapPin, Save } from "lucide-react";
import axios from "axios";
import { useNotification } from "../components/layout/NotificationProvider";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";
import ModulePageHeader from "../components/layout/ModulePageHeader";

const TeacherAttendanceAdmin = () => {
  const { showToast } = useNotification();
  const [attendance, setAttendance] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [selectedTeacher, setSelectedTeacher] = useState(null);
  const [selectedDate, setSelectedDate] = useState("");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [filterMode, setFilterMode] = useState("today");
  const [attendanceLocation, setAttendanceLocation] = useState({ latitude: "", longitude: "", radiusMeters: 200 });
  const [locationLoading, setLocationLoading] = useState(false);

  async function fetchAttendanceLocation() {
    try {
      const token = sessionStorage.getItem("token");
      const res = await axios.get("/api/schools/my-attendance-location", { headers: { Authorization: `Bearer ${token}` } });
      if (res.data.attendanceLocation) setAttendanceLocation(res.data.attendanceLocation);
    } catch (error) {
      console.log(error);
    }
  }

  const useCurrentLocation = () => {
    if (!navigator.geolocation) {
      showToast("Location is not supported by this browser.", "error");
      return;
    }
    setLocationLoading(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        setAttendanceLocation((current) => ({ ...current, latitude: coords.latitude, longitude: coords.longitude }));
        setLocationLoading(false);
      },
      () => {
        setLocationLoading(false);
        showToast("Please allow location access to set the school location.", "error");
      },
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 },
    );
  };

  const saveAttendanceLocation = async () => {
    const latitude = Number(attendanceLocation.latitude);
    const longitude = Number(attendanceLocation.longitude);
    const radiusMeters = Number(attendanceLocation.radiusMeters);

    if (!Number.isFinite(latitude) || latitude < -90 || latitude > 90) {
      showToast("Enter a valid latitude between -90 and 90.", "error");
      return;
    }

    if (!Number.isFinite(longitude) || longitude < -180 || longitude > 180) {
      showToast("Enter a valid longitude between -180 and 180.", "error");
      return;
    }

    if (!Number.isFinite(radiusMeters) || radiusMeters < 10) {
      showToast("The radius must be at least 10 meters.", "error");
      return;
    }

    try {
      const token = sessionStorage.getItem("token");
      await axios.put("/api/schools/my-attendance-location", {
        attendanceLocation: { latitude, longitude, radiusMeters },
      }, { headers: { Authorization: `Bearer ${token}` } });
      setAttendanceLocation({ latitude, longitude, radiusMeters });
      showToast("School attendance location saved successfully.");
    } catch (error) {
      showToast(error.response?.data?.message || "Unable to save attendance location.", "error");
    }
  };

  async function fetchTeachers() {
    try {
      const token = sessionStorage.getItem("token");
      const res = await axios.get("/api/auth/teachers", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setTeachers(res.data);
    } catch (error) {
      console.log(error);
    }
  };

  async function fetchAttendance() {
    try {
      const token = sessionStorage.getItem("token");
      const params = {
        teacherId: selectedTeacher?.value || "",
      };

      if (filterMode === "today") {
        params.period = "today";
      } else if (filterMode === "month") {
        params.period = "month";
      } else if (filterMode === "year") {
        params.period = "year";
      } else if (filterMode === "custom") {
        if (fromDate) params.fromDate = fromDate;
        if (toDate) params.toDate = toDate;
      } else if (selectedDate) {
        params.date = selectedDate;
      }

      const res = await axios.get("/api/attendance/teachers", {
        headers: { Authorization: `Bearer ${token}` },
        params,
      });
      setAttendance(res.data.attendance);
    } catch (error) {
      console.log(error);
      showToast(error.response?.data?.message || "Unable to load teacher attendance.", "error");
    }
  };

  useEffect(() => {
    fetchTeachers();
    fetchAttendanceLocation();
  }, []);

  useEffect(() => {
    fetchAttendance();
  }, [selectedTeacher, filterMode, selectedDate, fromDate, toDate]);

  const presentCount = attendance.filter(
    (item) => item.status === "present",
  ).length;
  const lateCount = attendance.filter((item) => item.status === "late").length;
  const allTeacherOptions = [
    { value: "", label: "All Teachers" },
    ...teachers.map((teacher) => ({
      value: teacher._id,
      label: `${teacher.name} (${teacher.email})`,
    })),
  ];

  return (
    <div className="flex min-h-screen bg-slate-100">
      <Sidebar />
      <div className="flex-1">
        <Navbar />
        <main className="bg-[linear-gradient(180deg,#f8fafc_0%,#f1f5f9_100%)] p-4 md:p-6 lg:p-8">
          <ModulePageHeader
            eyebrow="Teacher Attendance"
            title="Teacher Attendance Overview"
            subtitle="Search and review teacher attendance records with date filtering."
            icon={Users}
            badgeLabel="Admin"
            badgeIcon={CalendarDays}
          />

          <section className="grid gap-4 md:grid-cols-3 mb-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.35)]">
              <p className="text-xs uppercase tracking-[0.24em] text-slate-400">
                Records
              </p>
              <p className="mt-3 text-3xl font-semibold text-slate-900">
                {attendance.length}
              </p>
              <p className="mt-2 text-sm text-slate-500">
                Total teacher check-ins
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.35)]">
              <p className="text-xs uppercase tracking-[0.24em] text-slate-400">
                Present
              </p>
              <p className="mt-3 text-3xl font-semibold text-green-700">
                {presentCount}
              </p>
            </div>
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.35)]">
              <p className="text-xs uppercase tracking-[0.24em] text-slate-400">
                Late
              </p>
              <p className="mt-3 text-3xl font-semibold text-yellow-700">
                {lateCount}
              </p>
            </div>
          </section>

          <section className="mb-6 rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.35)]">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-100 text-sky-700"><MapPin size={18} /></div>
              <div>
                <h2 className="text-lg font-semibold text-slate-900">School Attendance Location</h2>
                <p className="text-sm text-slate-500">Teachers must check in and out within this radius.</p>
              </div>
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              <label className="grid gap-2 text-sm font-semibold text-slate-700">Latitude<input type="number" step="any" value={attendanceLocation.latitude} onChange={(e) => setAttendanceLocation({ ...attendanceLocation, latitude: e.target.value })} placeholder="30.7090" className="rounded-xl border border-slate-200 bg-slate-50 p-3 font-normal text-slate-900" /></label>
              <label className="grid gap-2 text-sm font-semibold text-slate-700">Longitude<input type="number" step="any" value={attendanceLocation.longitude} onChange={(e) => setAttendanceLocation({ ...attendanceLocation, longitude: e.target.value })} placeholder="76.6935" className="rounded-xl border border-slate-200 bg-slate-50 p-3 font-normal text-slate-900" /></label>
              <label className="grid gap-2 text-sm font-semibold text-slate-700">Allowed radius (meters)<input type="number" min="10" value={attendanceLocation.radiusMeters} onChange={(e) => setAttendanceLocation({ ...attendanceLocation, radiusMeters: e.target.value })} placeholder="200" className="rounded-xl border border-slate-200 bg-slate-50 p-3 font-normal text-slate-900" /></label>
            </div>
            <div className="mt-4 flex flex-wrap gap-3">
              <button type="button" onClick={useCurrentLocation} className="inline-flex items-center gap-2 rounded-xl bg-slate-100 px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-200"><MapPin size={16} /> {locationLoading ? "Locating..." : "Use current location"}</button>
              <button type="button" onClick={saveAttendanceLocation} className="inline-flex items-center gap-2 rounded-xl bg-sky-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-sky-700"><Save size={16} /> Save location</button>
              {attendanceLocation.latitude !== "" && attendanceLocation.longitude !== "" && <a href={`https://www.google.com/maps?q=${attendanceLocation.latitude},${attendanceLocation.longitude}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-sm font-semibold text-sky-700 hover:bg-sky-50"><MapPin size={16} /> View on map</a>}
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.35)] mb-6">
            <div className="mb-4 flex items-center justify-between gap-3 flex-wrap">
              <div>
                <p className="text-xs uppercase tracking-[0.24em] text-slate-400">Attendance view</p>
                <h2 className="mt-2 text-lg font-semibold text-slate-900">Filter teacher attendance</h2>
              </div>
            </div>

            <div className="mb-4 flex flex-wrap gap-2">
              {[
                { value: "today", label: "Today" },
                { value: "month", label: "Monthly" },
                { value: "year", label: "Yearly" },
                { value: "all", label: "All Records" },
                { value: "custom", label: "Custom Range" },
              ].map((option) => (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => {
                    setFilterMode(option.value);
                    if (option.value !== "custom") {
                      setFromDate("");
                      setToDate("");
                    }
                  }}
                  className={`rounded-full px-4 py-2 text-sm font-semibold transition ${filterMode === option.value ? "bg-slate-900 text-white" : "bg-slate-100 text-slate-700 hover:bg-slate-200"}`}
                >
                  {option.label}
                </button>
              ))}
            </div>

            <div className="grid gap-4 md:grid-cols-4">
              <Select
                options={allTeacherOptions}
                value={selectedTeacher}
                onChange={(selected) => setSelectedTeacher(selected)}
                placeholder="Search Teacher..."
                isSearchable
                className="react-select-container"
                classNamePrefix="react-select"
              />
              {filterMode === "custom" ? (
                <>
                  <input
                    type="date"
                    value={fromDate}
                    onChange={(e) => setFromDate(e.target.value)}
                    className="rounded-xl border-slate-200 bg-slate-50 focus:ring-slate-200 border p-3 text-sm text-slate-900"
                    placeholder="From date"
                  />
                  <input
                    type="date"
                    value={toDate}
                    onChange={(e) => setToDate(e.target.value)}
                    className="rounded-xl border-slate-200 bg-slate-50 focus:ring-slate-200 border p-3 text-sm text-slate-900"
                    placeholder="To date"
                  />
                </>
              ) : (
                <input
                  type="date"
                  value={selectedDate}
                  onChange={(e) => setSelectedDate(e.target.value)}
                  className="rounded-xl border-slate-200 bg-slate-50 focus:ring-slate-200 border p-3 text-sm text-slate-900"
                />
              )}
              <button
                onClick={fetchAttendance}
                className="rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800"
              >
                Search
              </button>
            </div>
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.35)] overflow-x-auto">
            <table className="min-w-full text-sm text-slate-700">
              <thead className="bg-slate-50 text-left text-slate-700">
                <tr>
                  <th className="border px-4 py-3">Teacher</th>
                  <th className="border px-4 py-3">Status</th>
                  <th className="border px-4 py-3">Check In</th>
                  <th className="border px-4 py-3">Check Out</th>
                  <th className="border px-4 py-3">Working Hours</th>
                  <th className="border px-4 py-3">Date</th>
                  <th className="border px-4 py-3">Check-in Location</th>
                  <th className="border px-4 py-3">Check-out Location</th>
                </tr>
              </thead>
              <tbody>
                {attendance.map((record) => {
                  const workingHours =
                    record.checkIn && record.checkOut
                      ? (() => {
                          const diff =
                            new Date(record.checkOut) -
                            new Date(record.checkIn);
                          const h = Math.floor(diff / (1000 * 60 * 60));
                          const m = Math.floor(
                            (diff % (1000 * 60 * 60)) / (1000 * 60),
                          );
                          return `${h}h ${m}m`;
                        })()
                      : "--";

                  return (
                    <tr key={record._id} className="hover:bg-slate-50">
                      <td className="border px-4 py-3">
                        {record.teacherId?.name}
                      </td>
                      <td className="border px-4 py-3">
                        <span
                          className={`inline-flex rounded-full px-3 py-1 text-sm font-semibold ${record.status === "late" ? "bg-yellow-100 text-yellow-700" : "bg-green-100 text-green-700"}`}
                        >
                          {record.status === "late" ? "Late" : "Present"}
                        </span>
                      </td>
                      <td className="border px-4 py-3">
                        {record.checkIn
                          ? new Date(record.checkIn).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                            })
                          : "--"}
                      </td>
                      <td className="border px-4 py-3">
                        {record.checkOut
                          ? new Date(record.checkOut).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                            })
                          : "--"}
                      </td>
                      <td className="border px-4 py-3">{workingHours}</td>
                      <td className="border px-4 py-3">
                        {new Date(record.date).toLocaleDateString("en-GB", {
                          day: "2-digit",
                          month: "short",
                          year: "numeric",
                        })}
                      </td>
                      <td className="border px-4 py-3">
                        <AttendanceLocation location={record.checkInLocation} />
                      </td>
                      <td className="border px-4 py-3">
                        <AttendanceLocation location={record.checkOutLocation} />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
            {attendance.length === 0 && (
              <p className="py-6 text-center text-slate-500">
                No teacher attendance found.
              </p>
            )}
          </section>
        </main>
      </div>
    </div>
  );
};

export default TeacherAttendanceAdmin;

const AttendanceLocation = ({ location }) =>
  location ? (
    <a
      href={`https://www.google.com/maps?q=${location.latitude},${location.longitude}`}
      target="_blank"
      rel="noreferrer"
      className="font-semibold text-sky-700 hover:text-sky-900"
    >
      View map
    </a>
  ) : (
    <span className="text-slate-400">Not recorded</span>
  );
