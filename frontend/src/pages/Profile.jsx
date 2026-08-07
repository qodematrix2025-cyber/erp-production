import { UserRound, Mail, ShieldCheck, School } from "lucide-react";
import { useEffect, useState } from "react";
import axios from "axios";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";
import ModulePageHeader from "../components/layout/ModulePageHeader";
import ChangePasswordForm from "../components/profile/ChangePasswordForm";

const Profile = () => {
  const [profile, setProfile] = useState(null);

  const fetchProfile = async () => {
    try {
      const token = localStorage.getItem("token");

      const { data } = await axios.get("/api/auth/me", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setProfile(data);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, []);

  return (
    <div className="flex min-h-screen bg-slate-100">
      <Sidebar />

      <div className="flex-1">
        <Navbar />

        <main className="bg-[linear-gradient(180deg,#f8fafc_0%,#f1f5f9_100%)] p-4 md:p-6 lg:p-8">
          <ModulePageHeader
            eyebrow="Account"
            title="My Profile"
            subtitle="View your account information and manage your password securely."
            icon={UserRound}
            badgeLabel="Profile"
          />

          {/* Summary Cards */}

          <section className="grid gap-6 xl:grid-cols-4 mt-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)]">
              <div className="flex items-center gap-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-900 text-white">
                  <UserRound size={20} />
                </div>

                <div>
                  <p className="text-xs uppercase tracking-[0.24em] text-slate-400">
                    Name
                  </p>

                  <p className="mt-2 text-lg font-semibold text-slate-900">
                    {profile?.name}
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)]">
              <div className="flex items-center gap-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-900 text-white">
                  <Mail size={20} />
                </div>

                <div>
                  <p className="text-xs uppercase tracking-[0.24em] text-slate-400">
                    Email
                  </p>

                  <p className="mt-2 text-sm font-semibold text-slate-900">
                    {profile?.email}
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)]">
              <div className="flex items-center gap-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-900 text-white">
                  <ShieldCheck size={20} />
                </div>

                <div>
                  <p className="text-xs uppercase tracking-[0.24em] text-slate-400">
                    Role
                  </p>

                  <p className="mt-2 text-lg font-semibold text-slate-900 capitalize">
                    {profile?.role}
                  </p>
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)]">
              <div className="flex items-center gap-4">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-900 text-white">
                  <School size={20} />
                </div>

                <div>
                  <p className="text-xs uppercase tracking-[0.24em] text-slate-400">
                    School
                  </p>

                  <p className="mt-2 text-sm font-semibold text-slate-900 line-clamp-2">
                    {profile?.role === "superAdmin"
                      ? "N/A"
                      : profile?.schoolId?.schoolName || "N/A"}
                  </p>
                </div>
              </div>
            </div>
          </section>

          <section className="mt-6">
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)]">
              <div className="mb-6">
                <h2 className="text-xl font-semibold text-slate-900">
                  Account Information
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  Your account details are shown below.
                </p>
              </div>

              <div className="grid gap-6 md:grid-cols-2">
                <div>
                  <label className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                    Full Name
                  </label>

                  <div className="mt-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 font-medium">
                    {profile?.name}
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                    Email Address
                  </label>

                  <div className="mt-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 font-medium">
                    {profile?.email}
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                    Role
                  </label>

                  <div className="mt-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 font-medium capitalize">
                    {profile?.role}
                  </div>
                </div>

                <div>
                  <label className="text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
                    School
                  </label>
                  <div className="mt-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 font-medium">
                    {profile?.role === "superAdmin"
                      ? "N/A"
                      : profile?.schoolId?.schoolName || "N/A"}
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section className="mt-6">
            <ChangePasswordForm />
          </section>
        </main>
      </div>
    </div>
  );
};

export default Profile;
