import {useState, useEffect} from "react";
import { useNotification } from "../components/layout/NotificationProvider";
import axios from "axios";
import {
  Building2,
  PencilLine,
  PlusCircle,
  Search,
  Trash2,
} from "lucide-react";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";
import ModulePageHeader from "../components/layout/ModulePageHeader";

const Schools = () => {
  const [schoolName, setSchoolName] = useState("");
  const { showToast, confirmAction } = useNotification();
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [searchSchool, setSearchSchool] = useState("");

  const [schools, setSchools] = useState([]);
  const [editingSchoolId, setEditingSchoolId] = useState(null);
  const [isEditing, setIsEditing] = useState(false);

  const handleCreateSchool = async () => {
    if (!schoolName.trim() || !address.trim() || !phone.trim() || !email.trim()) {
      showToast("Please complete all required school fields.", "error");
      return;
    }

    if (!/^\d{10}$/.test(phone)) {
      showToast("Phone number must be exactly 10 digits.", "error");
      return;
    }

    try {
      const token = sessionStorage.getItem("token");

      await axios.post(
        "/api/schools/create",
        {
          schoolName,
          address,
          phone,
          email,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      fetchSchools();
      setSchoolName("");
      setAddress("");
      setPhone("");
      setEmail("");
    } catch (error) {
      console.log(error);
    }
  };

  async function fetchSchools() {
    try {
      const token = sessionStorage.getItem("token");

      const response = await axios.get("/api/schools", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      // Normalize API response to ensure `schools` is always an array.
      const resp = response.data;
      if (Array.isArray(resp)) {
        setSchools(resp);
      } else if (Array.isArray(resp?.schools)) {
        setSchools(resp.schools);
      } else if (Array.isArray(resp?.data)) {
        setSchools(resp.data);
      } else {
        // Fallback: empty array to avoid runtime errors
        setSchools([]);
      }
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchSchools();
  }, []);

  const handleDeleteSchool = async (id) => {
    try {
      const confirmDelete = window.confirm(
        "Are you sure you want to delete this school?",
      );
      if (!confirmDelete) return;

      const token = sessionStorage.getItem("token");

      await axios.delete(`/api/schools/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      fetchSchools();
    } catch (error) {
      console.log(error);
    }
  };

  const handleEditSchool = (school) => {
    setSchoolName(school.schoolName);
    setAddress(school.address);
    setPhone(school.phone);
    setEmail(school.email);

    setEditingSchoolId(school._id);
    setIsEditing(true);
  };

  const handleUpdateSchool = async () => {
    if (!schoolName.trim() || !address.trim() || !phone.trim() || !email.trim()) {
      showToast("Please complete all required school fields.", "error");
      return;
    }

    if (!/^\d{10}$/.test(phone)) {
      showToast("Phone number must be exactly 10 digits.", "error");
      return;
    }

    try {
      const token = sessionStorage.getItem("token");

      await axios.put(
        `/api/schools/${editingSchoolId}`,
        {
          schoolName,
          address,
          phone,
          email,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      fetchSchools();
      setSchoolName("");
      setAddress("");
      setPhone("");
      setEmail("");
      setEditingSchoolId(null);
      setIsEditing(false);
    } catch (error) {
      console.log(error);
    }
  };

  const visibleSchools = (Array.isArray(schools) ? schools : [])
    .filter((school) =>
      (school?.schoolName || "").toLowerCase().includes(searchSchool.toLowerCase()),
    );

  return (
    <div className="flex min-h-screen bg-slate-100">
      <Sidebar />

      <div className="flex-1">
        <Navbar />

        <main className="bg-[linear-gradient(180deg,#f8fafc_0%,#f1f5f9_100%)] p-4 md:p-6 lg:p-8">
          <ModulePageHeader
            eyebrow="Network"
            title="School Management"
            subtitle="Create and maintain school campuses while keeping records centralized."
            icon={Building2}
            badgeLabel="Campus"
          />

          <section className="grid gap-6 xl:grid-cols-[minmax(0,420px)_minmax(0,1fr)]">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)] md:p-6">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white">
                  <PlusCircle size={18} />
                </div>

                <div>
                  <h2 className="text-lg font-semibold text-slate-900">
                    {isEditing ? "Update School" : "Add New School"}
                  </h2>
                  <p className="text-sm text-slate-500">
                    {isEditing
                      ? "Edit selected school details."
                      : "Register a new school campus into the ERP."}
                  </p>
                </div>
              </div>

              <div className="mt-5 grid gap-4">
                <label className="grid gap-2 text-sm font-medium text-slate-700">
                  School Name
                  <input
                    type="text"
                    value={schoolName}
                    onChange={(e) => setSchoolName(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 outline-none transition duration-200 focus:border-slate-300 focus:bg-white focus:ring-4 focus:ring-slate-200"
                    placeholder="Enter school name"
                  />
                </label>

                <label className="grid gap-2 text-sm font-medium text-slate-700">
                  Address
                  <input
                    type="text"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 outline-none transition duration-200 focus:border-slate-300 focus:bg-white focus:ring-4 focus:ring-slate-200"
                    placeholder="Enter address"
                  />
                </label>

                <label className="grid gap-2 text-sm font-medium text-slate-700">
                  Phone Number
                  <input
                    type="text"
                    inputMode="numeric"
                    maxLength={10}
                    value={phone}
                    onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 outline-none transition duration-200 focus:border-slate-300 focus:bg-white focus:ring-4 focus:ring-slate-200"
                    placeholder="Enter 10-digit phone number"
                  />
                </label>

                <label className="grid gap-2 text-sm font-medium text-slate-700">
                  Email Address
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 outline-none transition duration-200 focus:border-slate-300 focus:bg-white focus:ring-4 focus:ring-slate-200"
                    placeholder="Enter contact email"
                  />
                </label>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={
                      isEditing ? handleUpdateSchool : handleCreateSchool
                    }
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-[0_12px_24px_-14px_rgba(15,23,42,0.8)] transition duration-200 hover:-translate-y-0.5 hover:bg-slate-800"
                  >
                    <PlusCircle size={16} />
                    {isEditing ? "Update School" : "Create School"}
                  </button>

                  {isEditing ? (
                    <button
                      type="button"
                      onClick={() => {
                        setSchoolName("");
                        setAddress("");
                        setPhone("");
                        setEmail("");
                        setEditingSchoolId(null);
                        setIsEditing(false);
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
                    All Schools
                  </h2>
                  <p className="text-sm text-slate-500">
                    Browse all registered schools and edit campus details.
                  </p>
                </div>

                <div className="relative w-full sm:max-w-xs">
                  <Search
                    size={16}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    type="text"
                    placeholder="Search schools..."
                    value={searchSchool}
                    onChange={(e) => setSearchSchool(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-sm text-slate-700 outline-none transition duration-200 focus:border-slate-300 focus:bg-white focus:ring-4 focus:ring-slate-200"
                  />
                </div>
              </div>

              {visibleSchools.length > 0 ? (
                <div className="mt-5 overflow-x-auto rounded-2xl border border-slate-200 bg-slate-50 p-2">
                  <table className="min-w-full text-left text-sm">
                    <thead className="bg-slate-100 text-slate-600">
                      <tr>
                        <th className="px-4 py-3 font-semibold">School</th>
                        <th className="px-4 py-3 font-semibold">Email</th>
                        <th className="px-4 py-3 font-semibold">Phone</th>
                        <th className="px-4 py-3 font-semibold">Address</th>
                        <th className="px-4 py-3 font-semibold">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 bg-white">
                      {visibleSchools.map((school) => (
                        <tr
                          key={school._id}
                          className="transition duration-200 hover:bg-slate-50/80"
                        >
                          <td className="px-4 py-3 font-semibold text-slate-800">
                            {school.schoolName}
                          </td>
                          <td className="px-4 py-3 text-slate-600">
                            {school.email}
                          </td>
                          <td className="px-4 py-3 text-slate-600">
                            {school.phone}
                          </td>
                          <td className="px-4 py-3 text-slate-600">
                            {school.address}
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex flex-wrap gap-2">
                              <button
                                onClick={() => handleEditSchool(school)}
                                className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-3 py-2 text-xs font-semibold text-white transition duration-200 hover:-translate-y-0.5 hover:bg-amber-600"
                              >
                                <PencilLine size={14} />
                                Edit
                              </button>
                              <button
                                onClick={() => handleDeleteSchool(school._id)}
                                className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-3 py-2 text-xs font-semibold text-white transition duration-200 hover:-translate-y-0.5 hover:bg-rose-700"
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
              ) : (
                <div className="mt-5 px-4 py-10 text-center">
                  <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-slate-100 text-slate-500">
                    <Building2 size={18} />
                  </div>
                  <h3 className="mt-4 text-lg font-semibold text-slate-700">
                    No schools available
                  </h3>
                  <p className="mt-1 text-sm text-slate-500">
                    Add a new campus to start managing school data.
                  </p>
                </div>
              )}
            </div>
          </section>
        </main>
      </div>
    </div>
  );
};

export default Schools;
