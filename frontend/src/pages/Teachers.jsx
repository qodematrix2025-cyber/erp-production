import { useState, useEffect } from "react";
import axios from "axios";
import {
  GraduationCap,
  PlusCircle,
  PencilLine,
  Search,
  Trash2,
  Users,
  LockKeyhole,
} from "lucide-react";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";
import ModulePageHeader from "../components/layout/ModulePageHeader";
import ResetPasswordModal from "../components/profile/ResetPasswordModal";
import { useNotification } from "../components/layout/NotificationProvider";

const Teachers = () => {
  const { showToast } = useNotification();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [aadhaarNumber, setAadhaarNumber] = useState("");
  const [teachers, setTeachers] = useState([]);
  const [editingTeacherId, setEditingTeacherId] = useState(null);
  const [searchTeacher, setSearchTeacher] = useState("");
  const [showResetModal, setShowResetModal] = useState(false);
  const [selectedTeacher, setSelectedTeacher] = useState(null);

  const handleCreateTeacher = async () => {
    if (!name.trim() || !email.trim() || !password.trim()) {
      showToast("Please fill in teacher name, email, and password.", "error");
      return;
    }

    if (phone && !/^\d{10}$/.test(phone)) {
      showToast("Teacher mobile number must be exactly 10 digits.", "error");
      return;
    }

    if (aadhaarNumber && !/^\d{12}$/.test(aadhaarNumber)) {
      showToast("Aadhaar number must be exactly 12 digits.", "error");
      return;
    }

    try {
      const token = sessionStorage.getItem("token");

      const response = await axios.post(
        "/api/auth/create-teacher",
        {
          name: name.trim(),
          email: email.trim(),
          password,
          phone,
          address,
          aadhaarNumber,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      showToast(response.data?.message || "Teacher created successfully.");
      fetchTeachers();
      setName("");
      setEmail("");
      setPassword("");
      setPhone("");
      setAddress("");
      setAadhaarNumber("");
    } catch (error) {
      console.log(error);
      showToast(error.response?.data?.message || "Unable to create teacher.", "error");
    }
  };

  async function fetchTeachers() {
    try {
      const token = sessionStorage.getItem("token");

      const response = await axios.get(
        "/api/auth/teachers",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      setTeachers(response.data);
    } catch (error) {
      console.log(error);
    }
  };

  const handleEditTeacher = (teacher) => {
    setEditingTeacherId(teacher._id);
    setName(teacher.name);
    setEmail(teacher.email);
    setPhone(teacher.phone || "");
    setAddress(teacher.address || "");
    setAadhaarNumber(teacher.aadhaarNumber || "");
  };

  const handleUpdateTeacher = async () => {
    try {
      const token = sessionStorage.getItem("token");

      await axios.put(
        `/api/auth/teacher/${editingTeacherId}`,
        {
          name,
          email,
          phone,
          address,
          aadhaarNumber,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      fetchTeachers();
      setEditingTeacherId(null);
      setName("");
      setEmail("");
      setPassword("");
      setPhone("");
      setAddress("");
      setAadhaarNumber("");
    } catch (error) {
      console.log(error);
    }
  };

  const handleDeleteTeacher = async (id) => {
    try {
      const token = sessionStorage.getItem("token");

      await axios.delete(`/api/auth/teacher/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      fetchTeachers();
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchTeachers();
  }, []);

  const filteredTeachers = teachers.filter((teacher) =>
    teacher.name.toLowerCase().includes(searchTeacher.toLowerCase()),
  );

  return (
    <div className="flex min-h-screen bg-slate-100">
      <Sidebar />

      <div className="flex-1">
        <Navbar />

        <main className="bg-[linear-gradient(180deg,#f8fafc_0%,#f1f5f9_100%)] p-4 md:p-6 lg:p-8">
          <ModulePageHeader
            eyebrow="Faculty"
            title="Teacher Management"
            subtitle="Create, update and manage teacher profiles from a unified school ERP interface."
            icon={GraduationCap}
            badgeLabel="Staff"
            badgeIcon={Users}
          />

          <section className="grid gap-6 xl:grid-cols-[minmax(0,420px)_minmax(0,1fr)]">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)] md:p-6">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white">
                  <GraduationCap size={18} />
                </div>

                <div>
                  <h2 className="text-lg font-semibold text-slate-900">
                    {editingTeacherId ? "Update Teacher" : "Add New Teacher"}
                  </h2>
                  <p className="text-sm text-slate-500">
                    {editingTeacherId
                      ? "Edit teacher details and save changes."
                      : "Add a profile for a new teacher account."}
                  </p>
                </div>
              </div>

              <div className="mt-5 grid gap-4">
                <label className="grid gap-2 text-sm font-medium text-slate-700">
                  Teacher Name
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 outline-none transition duration-200 focus:border-slate-300 focus:bg-white focus:ring-4 focus:ring-slate-200"
                    placeholder="Enter teacher name"
                  />
                </label>

                <label className="grid gap-2 text-sm font-medium text-slate-700">
                  Email Address
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 outline-none transition duration-200 focus:border-slate-300 focus:bg-white focus:ring-4 focus:ring-slate-200"
                    placeholder="Enter teacher email"
                  />
                </label>

                <label className="grid gap-2 text-sm font-medium text-slate-700">
                  Password
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 outline-none transition duration-200 focus:border-slate-300 focus:bg-white focus:ring-4 focus:ring-slate-200"
                    placeholder="Enter password"
                  />
                </label>

                <label className="grid gap-2 text-sm font-medium text-slate-700">
                  Mobile Number
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={10}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 outline-none transition duration-200 focus:border-slate-300 focus:bg-white focus:ring-4 focus:ring-slate-200"
                    placeholder="Enter 10-digit mobile number"
                  />
                </label>

                <label className="grid gap-2 text-sm font-medium text-slate-700">
                  Address
                  <textarea
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    rows={2}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 outline-none transition duration-200 focus:border-slate-300 focus:bg-white focus:ring-4 focus:ring-slate-200"
                    placeholder="Enter teacher address"
                  />
                </label>

                <label className="grid gap-2 text-sm font-medium text-slate-700">
                  Aadhaar Number
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={12}
                    value={aadhaarNumber}
                    onChange={(e) => setAadhaarNumber(e.target.value.replace(/\D/g, ""))}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 outline-none transition duration-200 focus:border-slate-300 focus:bg-white focus:ring-4 focus:ring-slate-200"
                    placeholder="Enter 12-digit Aadhaar number"
                  />
                </label>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={
                      editingTeacherId
                        ? handleUpdateTeacher
                        : handleCreateTeacher
                    }
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-[0_12px_24px_-14px_rgba(15,23,42,0.8)] transition duration-200 hover:-translate-y-0.5 hover:bg-slate-800"
                  >
                    <PlusCircle size={16} />
                    {editingTeacherId ? "Update Teacher" : "Create Teacher"}
                  </button>

                  {editingTeacherId ? (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingTeacherId(null);
                        setName("");
                        setEmail("");
                        setPassword("");
                        setPhone("");
                        setAddress("");
                        setAadhaarNumber("");
                      }}
                      className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:bg-slate-50"
                    >
                      Cancel
                    </button>
                  ) : null}
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)] md:p-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-lg font-semibold text-slate-900">
                    All Teachers
                  </h2>
                  <p className="text-sm text-slate-500">
                    Search, review and manage teacher profiles.
                  </p>
                </div>

                <div className="relative w-full sm:max-w-xs">
                  <Search
                    size={16}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    type="text"
                    placeholder="Search teachers..."
                    value={searchTeacher}
                    onChange={(e) => setSearchTeacher(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-sm text-slate-700 outline-none transition duration-200 focus:border-slate-300 focus:bg-white focus:ring-4 focus:ring-slate-200"
                  />
                </div>
              </div>

              {filteredTeachers.length > 0 ? (
                <div className="mt-5 grid gap-3">
                  {filteredTeachers.map((teacher) => (
                    <div
                      key={teacher._id}
                      className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 md:flex-row md:items-center md:justify-between"
                    >
                      <div>
                        <h3 className="text-base font-semibold text-slate-900">
                          {teacher.name}
                        </h3>
                        <p className="text-sm text-slate-500">
                          {teacher.email}
                        </p>
                        <p className="text-sm text-slate-500">{teacher.role}</p>
                        <div className="mt-2 grid gap-1 text-xs text-slate-600 sm:grid-cols-2">
                          <span><strong>Mobile:</strong> {teacher.phone || "Not provided"}</span>
                          <span><strong>Aadhaar:</strong> {teacher.aadhaarNumber || "Not provided"}</span>
                          <span className="sm:col-span-2"><strong>Address:</strong> {teacher.address || "Not provided"}</span>
                        </div>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        <button
                          onClick={() => handleEditTeacher(teacher)}
                          className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-3 py-2 text-xs font-semibold text-white transition duration-200 hover:-translate-y-0.5 hover:bg-amber-600"
                        >
                          <PencilLine size={14} />
                          Edit
                        </button>

                        <button
                          onClick={() => {
                            setSelectedTeacher(teacher);
                            setShowResetModal(true);
                          }}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3 py-2 text-xs font-semibold text-white transition duration-200 hover:-translate-y-0.5 hover:bg-blue-700"
                        >
                          <LockKeyhole size={14} />
                          Reset Password
                        </button>

                        <button
                          onClick={() => handleDeleteTeacher(teacher._id)}
                          className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-3 py-2 text-xs font-semibold text-white transition duration-200 hover:-translate-y-0.5 hover:bg-rose-700"
                        >
                          <Trash2 size={14} />
                          Delete
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="mt-5 px-4 py-10 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
                    <Users size={18} />
                  </div>
                  <h3 className="mt-4 text-lg font-semibold text-slate-700">
                    No teachers found
                  </h3>
                  <p className="mt-1 text-sm text-slate-500">
                    Add a teacher profile or refine the search query.
                  </p>
                </div>
              )}
            </div>
          </section>
        </main>
        <ResetPasswordModal
          isOpen={showResetModal}
          onClose={() => {
            setShowResetModal(false);
            setSelectedTeacher(null);
          }}
          userId={selectedTeacher?._id}
          userName={selectedTeacher?.name}
        />
      </div>
    </div>
  );
};

export default Teachers;
