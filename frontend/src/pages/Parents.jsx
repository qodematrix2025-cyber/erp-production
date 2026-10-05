import { useState, useEffect } from "react";
import axios from "axios";
import {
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

const Parents = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [parents, setParents] = useState([]);
  const [editingParentId, setEditingParentId] = useState(null);
  const [searchParent, setSearchParent] = useState("");
  const [showResetModal, setShowResetModal] = useState(false);
  const [selectedParent, setSelectedParent] = useState(null);

  const handleCreateParent = async () => {
    try {
      const token = sessionStorage.getItem("token");

      await axios.post(
        "/api/auth/create-parent",
        {
          name,
          email,
          password,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      fetchParents();
      setName("");
      setEmail("");
      setPassword("");
    } catch (error) {
      console.log(error);
    }
  };

  async function fetchParents() {
    try {
      const token = sessionStorage.getItem("token");

      const response = await axios.get(
        "/api/auth/parents",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      setParents(response.data);
    } catch (error) {
      console.log(error);
    }
  };

  const handleEditParent = (parent) => {
    setEditingParentId(parent._id);
    setName(parent.name);
    setEmail(parent.email);
  };

  const handleUpdateParent = async () => {
    try {
      const token = sessionStorage.getItem("token");

      await axios.put(
        `/api/auth/parent/${editingParentId}`,
        {
          name,
          email,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      fetchParents();
      setEditingParentId(null);
      setName("");
      setEmail("");
      setPassword("");
    } catch (error) {
      console.log(error);
    }
  };

  const handleDeleteParent = async (id) => {
    try {
      const token = sessionStorage.getItem("token");

      await axios.delete(`/api/auth/parent/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      fetchParents();
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchParents();
  }, []);

  const filteredParents = parents.filter((parent) =>
    parent.name.toLowerCase().includes(searchParent.toLowerCase()),
  );

  return (
    <div className="flex min-h-screen bg-slate-100">
      <Sidebar />

      <div className="flex-1">
        <Navbar />

        <main className="bg-[linear-gradient(180deg,#f8fafc_0%,#f1f5f9_100%)] p-4 md:p-6 lg:p-8">
          <ModulePageHeader
            eyebrow="Community"
            title="Parent Management"
            subtitle="Manage parent accounts and keep contact information up to date."
            icon={Users}
            badgeLabel="Family"
          />

          <section className="grid gap-6 xl:grid-cols-[minmax(0,420px)_minmax(0,1fr)]">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)] md:p-6">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white">
                  <PlusCircle size={18} />
                </div>

                <div>
                  <h2 className="text-lg font-semibold text-slate-900">
                    {editingParentId ? "Update Parent" : "Add New Parent"}
                  </h2>
                  <p className="text-sm text-slate-500">
                    {editingParentId
                      ? "Edit the selected parent profile."
                      : "Create a parent account for student guardians."}
                  </p>
                </div>
              </div>

              <div className="mt-5 grid gap-4">
                <label className="grid gap-2 text-sm font-medium text-slate-700">
                  Parent Name
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 outline-none transition duration-200 focus:border-slate-300 focus:bg-white focus:ring-4 focus:ring-slate-200"
                    placeholder="Enter parent name"
                  />
                </label>

                <label className="grid gap-2 text-sm font-medium text-slate-700">
                  Email Address
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 outline-none transition duration-200 focus:border-slate-300 focus:bg-white focus:ring-4 focus:ring-slate-200"
                    placeholder="Enter parent email"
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

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={
                      editingParentId ? handleUpdateParent : handleCreateParent
                    }
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-[0_12px_24px_-14px_rgba(15,23,42,0.8)] transition duration-200 hover:-translate-y-0.5 hover:bg-slate-800"
                  >
                    <PlusCircle size={16} />
                    {editingParentId ? "Update Parent" : "Create Parent"}
                  </button>

                  {editingParentId ? (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingParentId(null);
                        setName("");
                        setEmail("");
                        setPassword("");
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
                    All Parents
                  </h2>
                  <p className="text-sm text-slate-500">
                    Manage parent contact details and active records.
                  </p>
                </div>

                <div className="relative w-full sm:max-w-xs">
                  <Search
                    size={16}
                    className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                  />
                  <input
                    type="text"
                    placeholder="Search parents..."
                    value={searchParent}
                    onChange={(e) => setSearchParent(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-sm text-slate-700 outline-none transition duration-200 focus:border-slate-300 focus:bg-white focus:ring-4 focus:ring-slate-200"
                  />
                </div>
              </div>

              {filteredParents.length > 0 ? (
                <div className="mt-5 overflow-x-auto rounded-2xl border border-slate-200 bg-slate-50 p-2">
                  <table className="min-w-full text-left text-sm">
                    <thead className="bg-slate-100 text-slate-600">
                      <tr>
                        <th className="px-4 py-3 font-semibold">Parent</th>
                        <th className="px-4 py-3 font-semibold">Email</th>
                        <th className="px-4 py-3 font-semibold">Role</th>
                        <th className="px-4 py-3 font-semibold">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 bg-white">
                      {filteredParents.map((parent) => (
                        <tr
                          key={parent._id}
                          className="transition duration-200 hover:bg-slate-50/80"
                        >
                          <td className="px-4 py-3 font-semibold text-slate-800">
                            {parent.name}
                          </td>
                          <td className="px-4 py-3 text-slate-600">
                            {parent.email}
                          </td>
                          <td className="px-4 py-3 text-slate-600">
                            {parent.role}
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex flex-wrap gap-2">
                              <button
                                onClick={() => handleEditParent(parent)}
                                className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-3 py-2 text-xs font-semibold text-white transition duration-200 hover:-translate-y-0.5 hover:bg-amber-600"
                              >
                                <PencilLine size={14} />
                                Edit
                              </button>

                              <button
                                onClick={() => {
                                  setSelectedParent(parent);
                                  setShowResetModal(true);
                                }}
                                className="inline-flex items-center gap-1.5 rounded-xl bg-blue-600 px-3 py-2 text-xs font-semibold text-white transition duration-200 hover:-translate-y-0.5 hover:bg-blue-700"
                              >
                                <LockKeyhole size={14} />
                                Reset Password
                              </button>

                              <button
                                onClick={() => handleDeleteParent(parent._id)}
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
                    <Users size={18} />
                  </div>
                  <h3 className="mt-4 text-lg font-semibold text-slate-700">
                    No parents found
                  </h3>
                  <p className="mt-1 text-sm text-slate-500">
                    Create a parent record to begin managing family access.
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
            setSelectedParent(null);
          }}
          userId={selectedParent?._id}
          userName={selectedParent?.name}
        />
      </div>
    </div>
  );
};

export default Parents;
