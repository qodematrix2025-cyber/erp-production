import { useEffect, useState } from "react";
import { BookOpen, Users } from "lucide-react";
import { useNotification } from "../components/layout/NotificationProvider";
import axios from "axios";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";
import ModulePageHeader from "../components/layout/ModulePageHeader";

const TeacherAddStudent = () => {
  const { showToast } = useNotification();
  const [classes, setClasses] = useState([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [classId, setClassId] = useState("");
  const [fatherName, setFatherName] = useState("");
  const [motherName, setMotherName] = useState("");
  const [dob, setDob] = useState("");
  const [gender, setGender] = useState("Male");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [loading, setLoading] = useState(false);

  async function fetchClasses() {
    try {
      const token = sessionStorage.getItem("token");
      const res = await axios.get(
        "/api/classes/classes",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );
      setClasses(res.data);
    } catch (error) {
      console.log(error);
      showToast("Unable to load classes.", "error");
    }
  }

  useEffect(() => {
    fetchClasses();
  }, []);

  const handleCreateStudent = async () => {
    if (!name || !email || !password || !classId || !fatherName || !motherName || !dob || !phone) {
      showToast("Please complete all required fields.", "error");
      return;
    }

    if (!/^\d{10}$/.test(phone)) {
      showToast("Phone number must be exactly 10 digits.", "error");
      return;
    }

    try {
      setLoading(true);
      const token = sessionStorage.getItem("token");
      const formData = new FormData();
      formData.append("name", name);
      formData.append("email", email);
      formData.append("password", password);
      formData.append("classId", classId);
      formData.append("fatherName", fatherName);
      formData.append("motherName", motherName);
      formData.append("dob", dob);
      formData.append("gender", gender);
      formData.append("phone", phone);
      formData.append("address", address);

      const res = await axios.post(
        "/api/auth/create-student",
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "multipart/form-data",
          },
        },
      );
      showToast(res.data.message || "Student created successfully.");
      setName("");
      setEmail("");
      setPassword("");
      setClassId("");
      setFatherName("");
      setMotherName("");
      setDob("");
      setGender("Male");
      setPhone("");
      setAddress("");
    } catch (error) {
      console.log(error);
      showToast(error.response?.data?.message || "Unable to create student.", "error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen bg-slate-100">
      <Sidebar />

      <div className="flex-1">
        <Navbar />

        <main className="bg-[linear-gradient(180deg,#f8fafc_0%,#f1f5f9_100%)] p-4 md:p-6 lg:p-8">
          <ModulePageHeader
            eyebrow="Teacher Workspace"
            title="Add New Student"
            subtitle="Create a new student and assign them to your class."
            icon={Users}
            badgeLabel="Teacher Only"
          />

          <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.35)]">
            <div className="grid gap-6 lg:grid-cols-[minmax(0,580px)_320px]">
              <div className="space-y-4">
                <div>
                  <h2 className="text-xl font-semibold text-slate-900">Create student profile</h2>
                  <p className="mt-2 text-sm text-slate-500">
                    Add a new learner directly from the teacher portal. This student will be assigned to a class you manage.
                  </p>
                </div>

                <div className="grid gap-4">
                  <label className="grid gap-2 text-sm font-medium text-slate-700">
                    Student Name
                    <input
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Enter student name"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 outline-none transition duration-200 focus:border-slate-300 focus:bg-white focus:ring-2 focus:ring-slate-200"
                    />
                  </label>

                  <label className="grid gap-2 text-sm font-medium text-slate-700">
                    Email Address
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="Enter student email"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 outline-none transition duration-200 focus:border-slate-300 focus:bg-white focus:ring-2 focus:ring-slate-200"
                    />
                  </label>

                  <label className="grid gap-2 text-sm font-medium text-slate-700">
                    Temporary Password
                    <input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter password"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 outline-none transition duration-200 focus:border-slate-300 focus:bg-white focus:ring-2 focus:ring-slate-200"
                    />
                  </label>

                  <label className="grid gap-2 text-sm font-medium text-slate-700">
                    Father's Name
                    <input
                      value={fatherName}
                      onChange={(e) => setFatherName(e.target.value)}
                      placeholder="Enter father's name"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 outline-none transition duration-200 focus:border-slate-300 focus:bg-white focus:ring-2 focus:ring-slate-200"
                    />
                  </label>

                  <label className="grid gap-2 text-sm font-medium text-slate-700">
                    Mother's Name
                    <input
                      value={motherName}
                      onChange={(e) => setMotherName(e.target.value)}
                      placeholder="Enter mother's name"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 outline-none transition duration-200 focus:border-slate-300 focus:bg-white focus:ring-2 focus:ring-slate-200"
                    />
                  </label>

                  <div className="grid gap-2 md:grid-cols-2">
                    <label className="grid gap-2 text-sm font-medium text-slate-700">
                      Date of Birth
                      <input
                        type="date"
                        value={dob}
                        onChange={(e) => setDob(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 outline-none transition duration-200 focus:border-slate-300 focus:bg-white focus:ring-2 focus:ring-slate-200"
                      />
                    </label>

                    <label className="grid gap-2 text-sm font-medium text-slate-700">
                      Gender
                      <select
                        value={gender}
                        onChange={(e) => setGender(e.target.value)}
                        className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 outline-none transition duration-200 focus:border-slate-300 focus:bg-white focus:ring-2 focus:ring-slate-200"
                      >
                        <option value="Male">Male</option>
                        <option value="Female">Female</option>
                        <option value="Other">Other</option>
                      </select>
                    </label>
                  </div>

                  <label className="grid gap-2 text-sm font-medium text-slate-700">
                    Phone Number
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={10}
                      value={phone}
                      onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                      placeholder="Enter 10-digit contact number"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 outline-none transition duration-200 focus:border-slate-300 focus:bg-white focus:ring-2 focus:ring-slate-200"
                    />
                  </label>

                  <label className="grid gap-2 text-sm font-medium text-slate-700">
                    Address
                    <textarea
                      value={address}
                      onChange={(e) => setAddress(e.target.value)}
                      placeholder="Enter home address"
                      rows={3}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 outline-none transition duration-200 focus:border-slate-300 focus:bg-white focus:ring-2 focus:ring-slate-200"
                    />
                  </label>

                  <label className="grid gap-2 text-sm font-medium text-slate-700">
                    Assign to Class
                    <select
                      value={classId}
                      onChange={(e) => setClassId(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900 outline-none transition duration-200 focus:border-slate-300 focus:bg-white focus:ring-2 focus:ring-slate-200"
                    >
                      <option value="">Select class</option>
                      {classes.map((cls) => (
                        <option key={cls._id} value={cls._id}>
                          {cls.className} - {cls.section}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <div className="flex flex-wrap gap-3">
                  <button
                    type="button"
                    onClick={handleCreateStudent}
                    disabled={loading}
                    className="inline-flex items-center justify-center rounded-xl bg-slate-900 px-5 py-3 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-400"
                  >
                    {loading ? "Creating..." : "Create Student"}
                  </button>
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-slate-50 p-5">
                <div className="flex items-center gap-3 text-slate-700">
                  <div className="flex h-12 w-12 items-center justify-center rounded-3xl bg-slate-900 text-white">
                    <BookOpen size={20} />
                  </div>
                  <div>
                    <p className="text-sm uppercase tracking-[0.24em] text-slate-400">Teacher class access</p>
                    <p className="mt-1 text-sm text-slate-600">You can only add students to the classes assigned to you.</p>
                  </div>
                </div>
                <div className="mt-6 space-y-3">
                  {classes.length ? (
                    classes.map((cls) => (
                      <div key={cls._id} className="rounded-2xl border border-slate-200 bg-white p-3">
                        <p className="font-semibold text-slate-900">{cls.className} - {cls.section}</p>
                        <p className="text-sm text-slate-500">Teacher: {cls.classTeacher?.name || "You"}</p>
                      </div>
                    ))
                  ) : (
                    <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-4 text-sm text-slate-500">
                      No class assignments found. Ask the admin to assign you a class first.
                    </div>
                  )}
                </div>
              </div>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
};

export default TeacherAddStudent;
