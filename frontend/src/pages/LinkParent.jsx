import { useState, useEffect } from "react";
import Select from "react-select";
import axios from "axios";
import { GraduationCap, Link2, UserRound } from "lucide-react";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";
import ModulePageHeader from "../components/layout/ModulePageHeader";
import { formatStudentLabel } from "../utils/studentDisplay";

const LinkParent = () => {
  const [parents, setParents] = useState([]);
  const [classes, setClasses] = useState([]);
  const [students, setStudents] = useState([]);

  const [selectedClass, setSelectedClass] = useState("");
  const [parentId, setParentId] = useState("");
  const [studentId, setStudentId] = useState("");
  const [relation, setRelation] = useState("");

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

  async function fetchClasses() {
    try {
      const token = sessionStorage.getItem("token");

      const res = await axios.get("/api/classes/classes", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setClasses(res.data);
    } catch (error) {
      console.log(error);
    }
  };

  async function fetchStudents(classId) {
    try {
      const token = sessionStorage.getItem("token");

      const res = await axios.get(
        `/api/auth/students/class/${classId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      setStudents(res.data);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchParents();
    fetchClasses();
  }, []);

  const handleLinkParent = async () => {
    try {
      const token = sessionStorage.getItem("token");

      const response = await axios.post(
        "/api/parents/link-student",
        {
          parentId,
          studentId,
          relation,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      console.log(response.data);

      setParentId("");
      setStudentId("");
      setRelation("");
      setSelectedClass("");
      setStudents([]);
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
            eyebrow="Parent linking"
            title="Link Parent To Student"
            subtitle="Associate a parent with the right student relationship record."
            icon={Link2}
            badgeLabel="Family mapping"
          />

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)] md:p-6">
            <div className="mb-4 flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white">
                <UserRound size={18} />
              </div>

              <div>
                <h2 className="text-lg font-semibold text-slate-900">
                  Family Association Form
                </h2>
                <p className="text-sm text-slate-500">
                  Choose the parent, class, student, and relationship to
                  complete the link.
                </p>
              </div>
            </div>

            <div className="grid gap-4">
              <label className="grid gap-2 text-sm font-medium text-slate-700">
                Parent
                <Select
                  options={parents.map((parent) => ({
                    value: parent._id,
                    label: `${parent.name} (${parent.email})`,
                  }))}
                  value={
                    parents
                      .filter((parent) => parent._id === parentId)
                      .map((parent) => ({
                        value: parent._id,
                        label: `${parent.name} (${parent.email})`,
                      }))[0] || null
                  }
                  onChange={(selected) =>
                    setParentId(selected ? selected.value : "")
                  }
                  placeholder="Search Parent..."
                  isClearable
                  className="text-sm"
                />
              </label>

              <label className="grid gap-2 text-sm font-medium text-slate-700">
                Class
                <select
                  value={selectedClass}
                  onChange={(e) => {
                    setSelectedClass(e.target.value);
                    setStudentId("");
                    fetchStudents(e.target.value);
                  }}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 outline-none transition duration-200 focus:border-slate-300 focus:bg-white focus:ring-4 focus:ring-slate-200"
                >
                  <option value="">Select Class</option>

                  {classes.map((cls) => (
                    <option key={cls._id} value={cls._id}>
                      {cls.className} - {cls.section}
                    </option>
                  ))}
                </select>
              </label>

              <label className="grid gap-2 text-sm font-medium text-slate-700">
                Student
                <select
                  value={studentId}
                  onChange={(e) => setStudentId(e.target.value)}
                  disabled={!selectedClass}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 outline-none transition duration-200 focus:border-slate-300 focus:bg-white focus:ring-4 focus:ring-slate-200 disabled:cursor-not-allowed disabled:bg-slate-100"
                >
                  <option value="">
                    {selectedClass ? "Select Student" : "Select Class First"}
                  </option>

                  {students.map((student) => (
                    <option key={student._id} value={student._id}>
                      {formatStudentLabel(student)}
                    </option>
                  ))}
                </select>
              </label>

              <label className="grid gap-2 text-sm font-medium text-slate-700">
                Relation
                <select
                  value={relation}
                  onChange={(e) => setRelation(e.target.value)}
                  className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 outline-none transition duration-200 focus:border-slate-300 focus:bg-white focus:ring-4 focus:ring-slate-200"
                >
                  <option value="">Select Relation</option>
                  <option value="father">Father</option>
                  <option value="mother">Mother</option>
                  <option value="guardian">Guardian</option>
                </select>
              </label>

              <button
                type="button"
                onClick={handleLinkParent}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-[0_12px_24px_-14px_rgba(15,23,42,0.8)] transition duration-200 hover:-translate-y-0.5 hover:bg-slate-800"
              >
                <Link2 size={16} />
                Link Parent
              </button>
            </div>
          </section>

          <section className="mt-6 grid gap-4 md:grid-cols-2">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)]">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">
                    Parents Loaded
                  </p>
                  <h3 className="mt-2 text-2xl font-bold text-slate-900">
                    {parents.length}
                  </h3>
                </div>

                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
                  <UserRound size={18} />
                </div>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)]">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-[0.24em] text-slate-400">
                    Students Loaded
                  </p>
                  <h3 className="mt-2 text-2xl font-bold text-sky-600">
                    {students.length}
                  </h3>
                </div>

                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-sky-50 text-sky-600">
                  <GraduationCap size={18} />
                </div>
              </div>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
};

export default LinkParent;
