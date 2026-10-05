import { useState, useEffect } from "react";
import axios from "axios";
import {
  CreditCard,
  GraduationCap,
  PencilLine,
  PlusCircle,
  Trash2,
} from "lucide-react";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";
import ModulePageHeader from "../components/layout/ModulePageHeader";

const Classes = () => {
  const [className, setClassName] = useState("");
  const [section, setSection] = useState("");
  const [annualFee, setAnnualFee] = useState("");
  const [annualTransportFee, setAnnualTransportFee] = useState("");
  const [feeMonths, setFeeMonths] = useState("10");
  const [classes, setClasses] = useState([]);
  const [editingClassId, setEditingClassId] = useState(null);
  const [formError, setFormError] = useState("");

  const resetClassForm = () => {
    setEditingClassId(null);
    setClassName("");
    setSection("");
    setAnnualFee("");
    setAnnualTransportFee("");
    setFeeMonths("10");
    setFormError("");
  };

  const handleCreateClass = async () => {
    try {
      setFormError("");
      const token = sessionStorage.getItem("token");

      const response = await axios.post(
        "/api/classes/create",
        {
          className,
          section,
          annualFee,
          annualTransportFee,
          feeMonths,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      console.log(response.data);

      fetchClasses();
      resetClassForm();
    } catch (error) {
      setFormError(error.response?.data?.message || "Unable to create class.");
    }
  };

  async function fetchClasses() {
    try {
      const token = sessionStorage.getItem("token");

      const response = await axios.get(
        "/api/classes/classes",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      setClasses(response.data);
    } catch (error) {
      console.log(error);
    }
  };

  const handleEditClass = (cls) => {
    setEditingClassId(cls._id);
    setClassName(cls.className);
    setSection(cls.section);
    setAnnualFee(cls.annualFee || "");
    setAnnualTransportFee(cls.annualTransportFee || "");
    setFeeMonths(String(cls.feeMonths || 10));
  };

  const handleUpdateClass = async () => {
    try {
      setFormError("");
      const token = sessionStorage.getItem("token");

      await axios.put(
        `/api/classes/${editingClassId}`,
        {
          className,
          section,
          annualFee,
          annualTransportFee,
          feeMonths,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      fetchClasses();
      resetClassForm();
    } catch (error) {
      setFormError(error.response?.data?.message || "Unable to update class.");
    }
  };

  const handleDeleteClass = async (id) => {
    try {
      const token = sessionStorage.getItem("token");

      await axios.delete(`/api/classes/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      fetchClasses();
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchClasses();
  }, []);

  return (
    <div className="flex min-h-screen bg-slate-100">
      <Sidebar />

      <div className="flex-1">
        <Navbar />

        <main className="bg-[linear-gradient(180deg,#f8fafc_0%,#f1f5f9_100%)] p-4 md:p-6 lg:p-8">
          <ModulePageHeader
            eyebrow="Academics"
            title="Class Management"
            subtitle="Create and maintain class sections from one consistent admin view."
            icon={GraduationCap}
            badgeLabel="Section setup"
          />

          <section className="grid gap-6 xl:grid-cols-[minmax(0,420px)_minmax(0,1fr)]">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)] md:p-6">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white">
                  <GraduationCap size={18} />
                </div>

                <div>
                  <h2 className="text-lg font-semibold text-slate-900">
                    {editingClassId ? "Edit Class" : "Add New Class"}
                  </h2>
                  <p className="text-sm text-slate-500">
                    Update the class and section details from the shared ERP
                    form shell.
                  </p>
                </div>
              </div>

              <div className="mt-5 grid gap-4">
                <label className="grid gap-2 text-sm font-medium text-slate-700">
                  Class Name
                  <input
                    type="text"
                    value={className}
                    onChange={(e) => setClassName(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 outline-none transition duration-200 focus:border-slate-300 focus:bg-white focus:ring-4 focus:ring-slate-200"
                    placeholder="Enter class name"
                  />
                </label>

                <label className="grid gap-2 text-sm font-medium text-slate-700">
                  Section
                  <input
                    type="text"
                    value={section}
                    onChange={(e) => setSection(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 outline-none transition duration-200 focus:border-slate-300 focus:bg-white focus:ring-4 focus:ring-slate-200"
                    placeholder="Enter section"
                  />
                </label>

                <div className="grid gap-4 sm:grid-cols-3">
                  <label className="grid gap-2 text-sm font-medium text-slate-700">
                    Annual Class Fee
                    <input
                      type="number"
                      min="0"
                      value={annualFee}
                      onChange={(event) => setAnnualFee(event.target.value)}
                      placeholder="Enter yearly fee"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 outline-none focus:border-slate-300 focus:bg-white focus:ring-4 focus:ring-slate-200"
                    />
                  </label>
                  <label className="grid gap-2 text-sm font-medium text-slate-700">
                    Annual Bus / Travel Fee
                    <input
                      type="number"
                      min="0"
                      value={annualTransportFee}
                      onChange={(event) => setAnnualTransportFee(event.target.value)}
                      placeholder="Optional yearly bus fee"
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 outline-none focus:border-slate-300 focus:bg-white focus:ring-4 focus:ring-slate-200"
                    />
                  </label>
                  <label className="grid gap-3 text-sm font-medium text-slate-700">
                    <div className="flex items-center gap-2">
                      <CreditCard size={16} className="text-cyan-600" />
                      <span>Billing Pattern (Fee Months)</span>
                    </div>
                    <select
                      value={feeMonths}
                      onChange={(event) => setFeeMonths(event.target.value)}
                      className="w-full rounded-lg border-2 border-slate-200 bg-slate-50 px-3 py-2.5 text-sm font-medium text-slate-700 outline-none transition duration-200 focus:border-cyan-400 focus:bg-white focus:ring-4 focus:ring-cyan-100"
                    >
                      {Array.from({ length: 12 }, (_, index) => index + 1).map((months) => (
                        <option key={months} value={months}>
                          {months} {months === 1 ? "month" : "months"}
                        </option>
                      ))}
                    </select>
                    <span className="text-xs font-normal text-slate-500">Define the monthly billing cycle for class fees.</span>
                  </label>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={
                      editingClassId ? handleUpdateClass : handleCreateClass
                    }
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-[0_12px_24px_-14px_rgba(15,23,42,0.8)] transition duration-200 hover:-translate-y-0.5 hover:bg-slate-800"
                  >
                    <PlusCircle size={16} />
                    {editingClassId ? "Update Class" : "Create Class"}
                  </button>

                  {editingClassId ? (
                    <button
                      type="button"
                      onClick={resetClassForm}
                      className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:bg-slate-50"
                    >
                      Cancel
                    </button>
                  ) : null}
                </div>

                {formError ? (
                  <p className="text-sm font-medium text-rose-600" role="alert">
                    {formError}
                  </p>
                ) : null}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)] md:p-6">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white">
                  <GraduationCap size={18} />
                </div>

                <div>
                  <h2 className="text-lg font-semibold text-slate-900">
                    All Classes
                  </h2>
                  <p className="text-sm text-slate-500">
                    Total configured sections: {classes.length}
                  </p>
                </div>
              </div>

              <div className="mt-5 grid gap-3">
                {classes.map((cls) => (
                  <div
                    key={cls._id}
                    className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 md:flex-row md:items-center md:justify-between"
                  >
                    <div>
                      <h3 className="text-base font-semibold text-slate-900">
                        {cls.className} - {cls.section}
                      </h3>
                      <p className="text-sm text-slate-500">
                        Tuition: ₹{Number(cls.annualFee || 0).toLocaleString()} · Bus: ₹{Number(cls.annualTransportFee || 0).toLocaleString()} · {cls.feeMonths || 10} months
                      </p>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      <button
                        onClick={() => handleEditClass(cls)}
                        className="inline-flex items-center gap-2 rounded-xl bg-amber-500 px-3 py-2 text-xs font-semibold text-white transition duration-200 hover:-translate-y-0.5 hover:bg-amber-600"
                      >
                        <PencilLine size={14} />
                        Edit
                      </button>

                      <button
                        onClick={() => handleDeleteClass(cls._id)}
                        className="inline-flex items-center gap-2 rounded-xl bg-rose-600 px-3 py-2 text-xs font-semibold text-white transition duration-200 hover:-translate-y-0.5 hover:bg-rose-700"
                      >
                        <Trash2 size={14} />
                        Delete
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </main>
      </div>
    </div>
  );
};

export default Classes;
