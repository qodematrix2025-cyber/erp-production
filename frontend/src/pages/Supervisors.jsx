import { useEffect, useMemo, useState } from "react";
import axios from "axios";
import { Check, Search, ShieldCheck, UserCheck, Users } from "lucide-react";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";
import ModulePageHeader from "../components/layout/ModulePageHeader";
import { useNotification } from "../components/layout/NotificationProvider";

const Supervisors = () => {
  const { showToast } = useNotification();
  const [teachers, setTeachers] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedTeacherIds, setSelectedTeacherIds] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const filteredTeachers = useMemo(() => {
    const normalizedSearch = searchTerm.trim().toLowerCase();

    if (!normalizedSearch) return teachers;

    return teachers.filter((teacher) =>
      [teacher.name, teacher.email, teacher.phone]
        .filter(Boolean)
        .some((value) => value.toLowerCase().includes(normalizedSearch)),
    );
  }, [searchTerm, teachers]);

  useEffect(() => {
    const loadTeachers = async () => {
      try {
        const token = sessionStorage.getItem("token");
        const response = await axios.get("/api/auth/teachers", {
          headers: { Authorization: `Bearer ${token}` },
        });
        const loadedTeachers = response.data || [];

        setTeachers(loadedTeachers);
        setSelectedTeacherIds(
          new Set(
            loadedTeachers
              .filter((teacher) => teacher.isSupervisor)
              .map((teacher) => teacher._id),
          ),
        );
      } catch (error) {
        showToast(error.response?.data?.message || "Unable to load teachers.", "error");
      } finally {
        setLoading(false);
      }
    };

    loadTeachers();
  }, [showToast]);

  const toggleTeacher = (teacherId) => {
    setSelectedTeacherIds((currentIds) => {
      const nextIds = new Set(currentIds);
      if (nextIds.has(teacherId)) {
        nextIds.delete(teacherId);
      } else {
        nextIds.add(teacherId);
      }
      return nextIds;
    });
  };

  const toggleVisibleTeachers = () => {
    setSelectedTeacherIds((currentIds) => {
      const nextIds = new Set(currentIds);
      const allVisibleSelected = filteredTeachers.every((teacher) =>
        nextIds.has(teacher._id),
      );

      filteredTeachers.forEach((teacher) => {
        if (allVisibleSelected) {
          nextIds.delete(teacher._id);
        } else {
          nextIds.add(teacher._id);
        }
      });

      return nextIds;
    });
  };

  const saveSupervisors = async () => {
    try {
      setSaving(true);
      const token = sessionStorage.getItem("token");
      const response = await axios.put(
        "/api/auth/teachers/supervisors",
        { teacherIds: [...selectedTeacherIds] },
        { headers: { Authorization: `Bearer ${token}` } },
      );

      setTeachers(response.data.teachers || []);
      showToast(response.data.message || "Supervisor assignments updated.");
    } catch (error) {
      showToast(
        error.response?.data?.message || "Unable to update supervisors.",
        "error",
      );
    } finally {
      setSaving(false);
    }
  };

  const visibleSelected = filteredTeachers.filter((teacher) =>
    selectedTeacherIds.has(teacher._id),
  ).length;
  const allVisibleSelected =
    filteredTeachers.length > 0 && visibleSelected === filteredTeachers.length;

  return (
    <div className="flex min-h-screen bg-slate-100">
      <Sidebar />

      <div className="flex-1">
        <Navbar />

        <main className="bg-[linear-gradient(180deg,#f8fafc_0%,#f1f5f9_100%)] p-4 md:p-6 lg:p-8">
          <ModulePageHeader
            eyebrow="Principal Workspace"
            title="Supervisor Assignment"
            subtitle="Choose teachers who should help supervise school activities and operations."
            icon={UserCheck}
            badgeLabel={`${selectedTeacherIds.size} selected`}
            badgeIcon={ShieldCheck}
          />

          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)]">
            <div className="flex flex-col gap-4 border-b border-slate-200 p-5 md:flex-row md:items-center md:justify-between md:p-6">
              <div>
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white">
                    <Users size={18} />
                  </div>
                  <div>
                    <h2 className="text-lg font-semibold text-slate-900">School Teachers</h2>
                    <p className="text-sm text-slate-500">
                      {teachers.length} teacher{teachers.length === 1 ? "" : "s"} in this school
                    </p>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-3 sm:flex-row">
                <label className="relative block min-w-0 sm:w-72">
                  <span className="sr-only">Search teachers</span>
                  <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={16} />
                  <input
                    type="search"
                    value={searchTerm}
                    onChange={(event) => setSearchTerm(event.target.value)}
                    placeholder="Search teachers"
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-sm outline-none transition focus:border-cyan-400 focus:bg-white focus:ring-4 focus:ring-cyan-100"
                  />
                </label>
                <button
                  type="button"
                  onClick={saveSupervisors}
                  disabled={saving || loading}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-700 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Check size={16} />
                  {saving ? "Saving..." : "Save Assignments"}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between border-b border-slate-100 bg-slate-50 px-5 py-3 text-sm md:px-6">
              <label className="flex cursor-pointer items-center gap-3 font-semibold text-slate-700">
                <input
                  type="checkbox"
                  checked={allVisibleSelected}
                  onChange={toggleVisibleTeachers}
                  disabled={filteredTeachers.length === 0}
                  className="h-4 w-4 accent-cyan-600"
                />
                Select visible teachers
              </label>
              <span className="text-slate-500">{visibleSelected} selected here</span>
            </div>

            {loading ? (
              <div className="p-10 text-center text-sm text-slate-500">Loading teachers...</div>
            ) : filteredTeachers.length === 0 ? (
              <div className="p-10 text-center text-sm text-slate-500">
                {teachers.length === 0 ? "No teachers found in this school." : "No teachers match your search."}
              </div>
            ) : (
              <div className="divide-y divide-slate-100">
                {filteredTeachers.map((teacher) => {
                  const isSelected = selectedTeacherIds.has(teacher._id);

                  return (
                    <label
                      key={teacher._id}
                      className="flex cursor-pointer items-center gap-4 px-5 py-4 transition hover:bg-cyan-50/50 md:px-6"
                    >
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleTeacher(teacher._id)}
                        className="h-5 w-5 shrink-0 accent-cyan-600"
                      />
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-cyan-100 font-bold text-cyan-700">
                        {teacher.name?.charAt(0)?.toUpperCase() || "T"}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-semibold text-slate-900">{teacher.name}</span>
                        <span className="block truncate text-sm text-slate-500">{teacher.email}</span>
                      </span>
                      <span className={isSelected ? "rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700" : "rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-500"}>
                        {isSelected ? "Supervisor" : "Teacher"}
                      </span>
                    </label>
                  );
                })}
              </div>
            )}
          </section>
        </main>
      </div>
    </div>
  );
};

export default Supervisors;
