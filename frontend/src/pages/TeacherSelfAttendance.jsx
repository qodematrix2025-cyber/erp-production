import {useEffect, useState} from "react";
import { CheckCircle2, CalendarDays, MapPin } from "lucide-react";
import { useNotification } from "../components/layout/NotificationProvider";
import axios from "axios";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";
import ModulePageHeader from "../components/layout/ModulePageHeader";

const getCurrentLocation = () =>
  new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error("Location is not supported by this browser."));
      return;
    }

    navigator.geolocation.getCurrentPosition(
      ({ coords }) =>
        resolve({
          latitude: coords.latitude,
          longitude: coords.longitude,
          accuracy: coords.accuracy,
        }),
      () => reject(new Error("Please allow location access to continue.")),
      { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 },
    );
  });

const locationLink = (location) =>
  location
    ? `https://www.google.com/maps?q=${location.latitude},${location.longitude}`
    : null;

const TeacherSelfAttendance = () => {
  const [attendance, setAttendance] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { showToast } = useNotification();

  async function fetchTodayAttendance() {
    try {
      const token = sessionStorage.getItem("token");
      const res = await axios.get("/api/attendance/teacher/today", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setAttendance(res.data.attendance);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchTodayAttendance();
  }, []);

  const handleCheckIn = async () => {
    try {
      setIsSubmitting(true);
      const location = await getCurrentLocation();
      const token = sessionStorage.getItem("token");
      const res = await axios.post(
        "/api/attendance/teacher/check-in",
        { location },
        { headers: { Authorization: `Bearer ${token}` } },
      );
      showToast(res.data.message);
      fetchTodayAttendance();
    } catch (error) {
      showToast(error.response?.data?.message || error.message, "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCheckOut = async () => {
    try {
      setIsSubmitting(true);
      const location = await getCurrentLocation();
      const token = sessionStorage.getItem("token");
      const res = await axios.put(
        "/api/attendance/teacher/check-out",
        { location },
        { headers: { Authorization: `Bearer ${token}` } },
      );
      showToast(res.data.message);
      fetchTodayAttendance();
    } catch (error) {
      showToast(error.response?.data?.message || error.message, "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const workingHours =
    attendance?.checkIn && attendance?.checkOut
      ? (() => {
          const diff = new Date(attendance.checkOut) - new Date(attendance.checkIn);
          const hours = Math.floor(diff / (1000 * 60 * 60));
          const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
          return `${hours}h ${minutes}m`;
        })()
      : attendance?.checkIn
      ? "In Progress"
      : "--";

  return (
    <div className="flex min-h-screen bg-slate-100">
      <Sidebar />
      <div className="flex-1">
        <Navbar />
        <main className="bg-[linear-gradient(180deg,#f8fafc_0%,#f1f5f9_100%)] p-4 md:p-6 lg:p-8">
          <ModulePageHeader
            eyebrow="Self Attendance"
            title="Mark Your Attendance"
            subtitle="Check in and check out for your teaching day."
            icon={CalendarDays}
            badgeLabel="Today"
            badgeIcon={CheckCircle2}
          />

          <section className="grid gap-6 md:grid-cols-2 mb-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.35)]">
              <h2 className="text-xl font-semibold text-slate-900 mb-4">Attendance Summary</h2>
              <div className="grid gap-4">
                <div className="rounded-2xl bg-slate-50 p-4">
                  <p className="text-sm uppercase tracking-[0.24em] text-slate-400">Status</p>
                  <p className="mt-2 text-2xl font-semibold text-slate-900">
                    {attendance ? (attendance.status === "late" ? "Late" : "Present") : "Not Checked In"}
                  </p>
                </div>
                <div className="rounded-2xl bg-slate-50 p-4">
                  <p className="text-sm uppercase tracking-[0.24em] text-slate-400">Check-in Location</p>
                  {locationLink(attendance?.checkInLocation) ? (
                    <a href={locationLink(attendance.checkInLocation)} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-2 text-sm font-semibold text-sky-700 hover:text-sky-900">
                      <MapPin size={16} /> View on map
                    </a>
                  ) : <p className="mt-2 text-sm text-slate-500">Not recorded</p>}
                </div>
                <div className="rounded-2xl bg-slate-50 p-4">
                  <p className="text-sm uppercase tracking-[0.24em] text-slate-400">Check-out Location</p>
                  {locationLink(attendance?.checkOutLocation) ? (
                    <a href={locationLink(attendance.checkOutLocation)} target="_blank" rel="noreferrer" className="mt-2 inline-flex items-center gap-2 text-sm font-semibold text-sky-700 hover:text-sky-900">
                      <MapPin size={16} /> View on map
                    </a>
                  ) : <p className="mt-2 text-sm text-slate-500">Not recorded</p>}
                </div>
                <div className="rounded-2xl bg-slate-50 p-4">
                  <p className="text-sm uppercase tracking-[0.24em] text-slate-400">Check In</p>
                  <p className="mt-2 text-2xl font-semibold text-slate-900">
                    {attendance?.checkIn ? new Date(attendance.checkIn).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "--"}
                  </p>
                </div>
                <div className="rounded-2xl bg-slate-50 p-4">
                  <p className="text-sm uppercase tracking-[0.24em] text-slate-400">Check Out</p>
                  <p className="mt-2 text-2xl font-semibold text-slate-900">
                    {attendance?.checkOut ? new Date(attendance.checkOut).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "--"}
                  </p>
                </div>
                <div className="rounded-2xl bg-slate-50 p-4">
                  <p className="text-sm uppercase tracking-[0.24em] text-slate-400">Working Hours</p>
                  <p className="mt-2 text-2xl font-semibold text-slate-900">{workingHours}</p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.35)]">
              <h2 className="text-2xl font-semibold text-slate-900 text-center mb-6">Today's Attendance</h2>
              {!attendance ? (
                <>
                  <p className="text-center text-slate-600 mb-8">You haven't marked attendance yet. Tap the button below to check in.</p>
                  <div className="flex justify-center">
                    <button
                      onClick={handleCheckIn}
                      disabled={isSubmitting}
                      className={`rounded-2xl bg-green-600 px-6 py-3 text-sm font-semibold text-white transition ${isSubmitting ? "cursor-not-allowed opacity-70" : "hover:bg-green-700"}`}
                    >
                      {isSubmitting ? "Checking In..." : "Check In"}
                    </button>
                  </div>
                </>
              ) : !attendance.checkOut ? (
                <>
                  <div className="rounded-2xl bg-emerald-50 p-4 mb-8 text-center text-emerald-700">
                    <p className="font-semibold">? You have checked in successfully.</p>
                    <p className="mt-2 text-slate-600">Remember to check out when your day ends.</p>
                  </div>
                  <div className="flex justify-center">
                    <button
                      onClick={handleCheckOut}
                      disabled={isSubmitting}
                      className={`rounded-2xl bg-rose-600 px-6 py-3 text-sm font-semibold text-white transition ${isSubmitting ? "cursor-not-allowed opacity-70" : "hover:bg-rose-700"}`}
                    >
                      {isSubmitting ? "Checking Out..." : "Check Out"}
                    </button>
                  </div>
                </>
              ) : (
                <div className="text-center">
                  <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-green-100 text-4xl text-green-700">
                    <CheckCircle2 size={32} />
                  </div>
                  <h3 className="text-2xl font-semibold text-slate-900">Attendance Completed</h3>
                  <p className="mt-2 text-slate-600">Your check-out has been recorded for today.</p>
                </div>
              )}
            </div>
          </section>
        </main>
      </div>
    </div>
  );
};

export default TeacherSelfAttendance;
