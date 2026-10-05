import { useState, useEffect } from "react";
import { useNotification } from "../components/layout/NotificationProvider";
import axios from "axios";
import {
  Building2,
  LockKeyhole,
  Mail,
  Pencil,
  Plus,
  ShieldCheck,
  Trash2,
  UserRound,
} from "lucide-react";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";
import ModulePageHeader from "../components/layout/ModulePageHeader";
import ResetPasswordModal from "../components/profile/ResetPasswordModal";

const Admins = () => {
  const [name, setName] = useState("");
  const { showToast, confirmAction } = useNotification();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [schoolId, setSchoolId] = useState("");

  const [schools, setSchools] = useState([]);
  const [admins, setAdmins] = useState([]);
  const [editingAdminId, setEditingAdminId] = useState(null);
  const [isEditing, setIsEditing] = useState(false);

  const [showResetModal, setShowResetModal] = useState(false);
  const [selectedAdmin, setSelectedAdmin] = useState(null);

  async function fetchSchools() {
    try {
      const token = sessionStorage.getItem("token");

      const response = await axios.get("/api/schools", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setSchools(response.data);
    } catch (error) {
      console.log(error);
    }
  };

  async function fetchAdmins() {
    try {
      const token = sessionStorage.getItem("token");

      const response = await axios.get(
        "/api/auth/admins",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      setAdmins(response.data);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchSchools();
    fetchAdmins();
  }, []);

  const handleCreateAdmin = async () => {
    try {
      const token = sessionStorage.getItem("token");

      const response = await axios.post(
        "/api/auth/create-admin",
        {
          name,
          email,
          password,
          schoolId,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      console.log(response.data);

      fetchAdmins();

      setName("");
      setEmail("");
      setPassword("");
      setSchoolId("");
    } catch (error) {
      console.log(error);
    }
  };

  const handleDeleteAdmin = async (id) => {
    try {
      const confirmed = await confirmAction(
        "Confirm action",
        "Are you sure you want to delete this Admin?",
      );
      if (!confirmed) return;
      const token = sessionStorage.getItem("token");

      await axios.delete(`/api/auth/admin/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      fetchAdmins();
    } catch (error) {
      console.log(error);
    }
  };

  const handleEditAdmin = (admin) => {
    setName(admin.name);
    setEmail(admin.email);
    setSchoolId(admin.schoolId?._id || "");

    setEditingAdminId(admin._id);
    setIsEditing(true);
  };

  const handleUpdateAdmin = async () => {
    try {
      const token = sessionStorage.getItem("token");

      await axios.put(
        `/api/auth/admin/${editingAdminId}`,
        {
          name,
          email,
          schoolId,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      fetchAdmins();

      setName("");
      setEmail("");
      setPassword("");
      setSchoolId("");

      setEditingAdminId(null);
      setIsEditing(false);
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-100">
      <Sidebar />

      <div className="flex-1">
        <Navbar />

        <main className="bg-[linear-gradient(180deg,#f8fafc_0%,#f1f5f9_100%)] p-4 md:p-6 lg:p-8">
          <ModulePageHeader
            eyebrow="Administration"
            title="Admin Management"
            subtitle="Manage admin accounts across schools."
            icon={ShieldCheck}
            badgeLabel="Access control"
            badgeIcon={UserRound}
          />

          <section className="grid gap-6 xl:grid-cols-[minmax(0,380px)_minmax(0,1fr)]">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)] md:p-6">
              <div className="mb-5 flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white">
                  <Plus size={18} />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-slate-900">
                    {isEditing ? "Update Admin" : "Create Admin"}
                  </h2>
                  <p className="text-sm text-slate-500">
                    {isEditing
                      ? "Modify the selected admin details."
                      : "Add a new admin to the school ERP."}
                  </p>
                </div>
              </div>

              <form className="space-y-4">
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Admin Name
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-700 outline-none transition duration-200 placeholder:text-slate-400 focus:border-slate-300 focus:bg-white focus:ring-4 focus:ring-slate-200"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Email
                  </label>
                  <div className="relative">
                    <Mail
                      size={16}
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-sm text-slate-700 outline-none transition duration-200 placeholder:text-slate-400 focus:border-slate-300 focus:bg-white focus:ring-4 focus:ring-slate-200"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Password
                  </label>
                  <div className="relative">
                    <LockKeyhole
                      size={16}
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-sm text-slate-700 outline-none transition duration-200 placeholder:text-slate-400 focus:border-slate-300 focus:bg-white focus:ring-4 focus:ring-slate-200"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-700">
                    Select School
                  </label>
                  <div className="relative">
                    <Building2
                      size={16}
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <select
                      value={schoolId}
                      onChange={(e) => setSchoolId(e.target.value)}
                      className="w-full appearance-none rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-sm text-slate-700 outline-none transition duration-200 focus:border-slate-300 focus:bg-white focus:ring-4 focus:ring-slate-200"
                    >
                      <option value="">Select School</option>

                      {schools.map((school) => (
                        <option key={school._id} value={school._id}>
                          {school.schoolName}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="flex flex-col gap-3 pt-1 sm:flex-row">
                  <button
                    type="button"
                    onClick={isEditing ? handleUpdateAdmin : handleCreateAdmin}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-[0_12px_24px_-14px_rgba(15,23,42,0.8)] transition duration-200 hover:-translate-y-0.5 hover:bg-slate-800"
                  >
                    <Plus size={16} />
                    {isEditing ? "Update Admin" : "Create Admin"}
                  </button>

                  {isEditing && (
                    <button
                      type="button"
                      onClick={() => {
                        setName("");
                        setEmail("");
                        setPassword("");
                        setSchoolId("");

                        setEditingAdminId(null);
                        setIsEditing(false);
                      }}
                      className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:bg-slate-50"
                    >
                      Cancel
                    </button>
                  )}
                </div>
              </form>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)] md:p-6">
              <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-lg font-semibold text-slate-900">
                    All Admins
                  </h2>
                  <p className="text-sm text-slate-500">
                    Review and manage all admin accounts.
                  </p>
                </div>

                <div className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1.5 text-xs font-semibold text-slate-700">
                  <ShieldCheck size={14} />
                  {admins.length} Records
                </div>
              </div>

              <div className="overflow-x-auto rounded-2xl border border-slate-200">
                <table className="min-w-full text-left text-sm">
                  <thead className="bg-slate-50 text-slate-600">
                    <tr>
                      <th className="px-4 py-3 font-semibold">Name</th>
                      <th className="px-4 py-3 font-semibold">Email</th>
                      <th className="px-4 py-3 font-semibold">School</th>
                      <th className="px-4 py-3 font-semibold">Action</th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-200 bg-white">
                    {admins.map((admin) => (
                      <tr
                        key={admin._id}
                        className="transition duration-200 hover:bg-slate-50/80"
                      >
                        <td className="px-4 py-3 font-medium text-slate-800">
                          {admin.name}
                        </td>

                        <td className="px-4 py-3 text-slate-600">
                          {admin.email}
                        </td>

                        <td className="px-4 py-3 text-slate-600">
                          {admin.schoolId?.schoolName || "No School Assigned"}
                        </td>

                        <td className="px-4 py-3">
                          <div className="flex flex-wrap gap-2">
                            <button
                              onClick={() => handleEditAdmin(admin)}
                              className="inline-flex items-center gap-1.5 rounded-xl bg-amber-500 px-3 py-2 text-xs font-semibold text-white transition duration-200 hover:-translate-y-0.5 hover:bg-amber-600"
                            >
                              <Pencil size={14} />
                              Edit
                            </button>

                            <button
                              onClick={() => {
                                setSelectedAdmin(admin);
                                setShowResetModal(true);
                              }}
                              className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3 py-2 text-xs font-semibold text-white transition duration-200 hover:-translate-y-0.5 hover:bg-blue-700"
                            >
                              <LockKeyhole size={14} />
                              Reset Password
                            </button>

                            <button
                              onClick={() => handleDeleteAdmin(admin._id)}
                              className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-3 py-2 text-xs font-semibold text-white transition duration-200 hover:-translate-y-0.5 hover:bg-rose-700"
                            >
                              <Trash2 size={14} />
                              Delete
                            </button>
                            
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        </main>
            <ResetPasswordModal
        isOpen={showResetModal}
        onClose={() => {
          setShowResetModal(false);
          setSelectedAdmin(null);
        }}
        userId={selectedAdmin?._id}
        userName={selectedAdmin?.name}
      />
      </div>
    </div>
  );
};

export default Admins;
