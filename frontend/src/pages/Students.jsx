import { useState, useEffect } from "react";
import axios from "axios";
import {
  BookOpen,
  CreditCard,
  FileDown,
  PencilLine,
  Printer,
  PlusCircle,
  Search,
  Trash2,
  Users,
  LockKeyhole,
} from "lucide-react";
import { jsPDF } from "jspdf";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";
import ModulePageHeader from "../components/layout/ModulePageHeader";
import ResetPasswordModal from "../components/profile/ResetPasswordModal";
import { useNotification } from "../components/layout/NotificationProvider";

const Students = () => {
  const { showToast } = useNotification();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fatherName, setFatherName] = useState("");
  const [motherName, setMotherName] = useState("");
  const [fatherPhone, setFatherPhone] = useState("");
  const [motherPhone, setMotherPhone] = useState("");
  const [fatherEmail, setFatherEmail] = useState("");
  const [motherEmail, setMotherEmail] = useState("");
  const [dob, setDob] = useState("");
  const [gender, setGender] = useState("Male");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [aadhaarNumber, setAadhaarNumber] = useState("");
  const [classId, setClassId] = useState("");
  const [students, setStudents] = useState([]);
  const [editingStudentId, setEditingStudentId] = useState(null);
  const [searchStudent, setSearchStudent] = useState("");
  const [filterClass, setFilterClass] = useState("");
  const [classes, setClasses] = useState([]);
  const [loading, setLoading] = useState(false);
const [showResetModal, setShowResetModal] = useState(false);
const [selectedStudent, setSelectedStudent] = useState(null);
  const [generatedCredentials, setGeneratedCredentials] = useState(null);
  const [admissionRecord, setAdmissionRecord] = useState(null);
  const [feePaid, setFeePaid] = useState("");
  const [feeConcession, setFeeConcession] = useState("");
  const [admissionFeeMonths, setAdmissionFeeMonths] = useState("10");
  const selectedClass = classes.find((item) => item._id === classId);
  const classAnnualFee = Number(selectedClass?.annualFee || 0);
  const classTransportFee = Number(selectedClass?.annualTransportFee || 0);
  const classTotalAnnualFee = classAnnualFee + classTransportFee;
  const selectedFeeMonths = Number(admissionFeeMonths || selectedClass?.feeMonths || 10);
  const feeConcessionAmount = Math.max(0, Number(feeConcession || 0));
  const feePaidAmount = Math.max(0, Number(feePaid || 0));
  const payableFee = Math.max(0, classTotalAnnualFee - feeConcessionAmount);
  const balanceFee = Math.max(0, payableFee - feePaidAmount);
  const monthlyFee = balanceFee / selectedFeeMonths;

  const clearAdmissionForm = () => {
    setName("");
    setEmail("");
    setPassword("");
    setFatherName("");
    setMotherName("");
    setFatherPhone("");
    setMotherPhone("");
    setFatherEmail("");
    setMotherEmail("");
    setDob("");
    setGender("Male");
    setPhone("");
    setAddress("");
    setAadhaarNumber("");
    setClassId("");
    setFeePaid("");
    setFeeConcession("");
    setAdmissionFeeMonths("10");
    setGeneratedCredentials(null);
    setAdmissionRecord(null);
  };

  const copyCredentials = async () => {
    if (!generatedCredentials) return;
    await navigator.clipboard.writeText(
      `Login ID: ${generatedCredentials.loginId}\nPassword: ${generatedCredentials.password}`,
    );
    showToast("Login details copied.");
  };

  const handleCreateStudent = async () => {
    if (loading) {
      return;
    }

    if (!name.trim() || !fatherName.trim() || !motherName.trim() || !dob || !phone.trim() || !classId) {
      showToast("Please fill the required student fields before creating a profile.", "error");
      return;
    }

    if (!/^\d{10}$/.test(phone)) {
      showToast("Phone number must be exactly 10 digits.", "error");
      return;
    }

    if ((fatherPhone && !/^\d{10}$/.test(fatherPhone)) || (motherPhone && !/^\d{10}$/.test(motherPhone))) {
      showToast("Parent mobile numbers must be exactly 10 digits.", "error");
      return;
    }

    if (feeConcessionAmount > classTotalAnnualFee) {
      showToast("Fee concession cannot exceed the total fee.", "error");
      return;
    }

    if (feePaidAmount > payableFee) {
      showToast("Fee paid cannot exceed the payable fee.", "error");
      return;
    }

    try {
      setLoading(true);
      const token = sessionStorage.getItem("token");
      const formData = new FormData();
      formData.append("name", name);
      formData.append("email", email);
      formData.append("password", password);
      formData.append("fatherName", fatherName);
      formData.append("motherName", motherName);
      formData.append("fatherPhone", fatherPhone);
      formData.append("motherPhone", motherPhone);
      formData.append("fatherEmail", fatherEmail);
      formData.append("motherEmail", motherEmail);
      formData.append("dob", dob);
      formData.append("gender", gender);
      formData.append("phone", phone);
      formData.append("address", address);
      formData.append("aadhaarNumber", aadhaarNumber);
      formData.append("totalFee", classTotalAnnualFee || "0");
      formData.append("transportFee", classTransportFee || "0");
      formData.append("feePaid", feePaid || "0");
      formData.append("feeConcession", feeConcession || "0");
      formData.append("feeMonths", selectedFeeMonths);
      if (classId) {
        formData.append("classId", classId);
      }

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

      showToast(res.data?.message || "Student created successfully.");
      setGeneratedCredentials(res.data?.credentials || null);
      if (res.data?.student) {
        setStudents((currentStudents) => [res.data.student, ...currentStudents]);
      }
      setAdmissionRecord({
        name,
        fatherName,
        motherName,
        fatherPhone,
        motherPhone,
        fatherEmail,
        motherEmail,
        dob,
        gender,
        phone,
        address,
        aadhaarNumber,
        totalFee: classTotalAnnualFee || "0",
        tuitionFee: classAnnualFee || "0",
        transportFee: classTransportFee || "0",
        feePaid: feePaid || "0",
        feeConcession: feeConcession || "0",
        feeMonths: selectedFeeMonths,
        monthlyFee,
        payableFee,
        balanceFee,
        className: classes.find((item) => item._id === classId)
          ? `${classes.find((item) => item._id === classId).className} - ${classes.find((item) => item._id === classId).section}`
          : "",
        studentUniqueId: res.data?.student?.studentUniqueId || res.data?.credentials?.loginId,
        credentials: res.data?.credentials,
        admittedAt: new Date().toLocaleString(),
      });
      const refreshedStudents = await fetchStudents();
      if (!refreshedStudents?.length && res.data?.student) {
        setStudents([res.data.student]);
      }
      setName("");
      setEmail("");
      setPassword("");
      setFatherName("");
      setMotherName("");
      setFatherPhone("");
      setMotherPhone("");
      setFatherEmail("");
      setMotherEmail("");
      setDob("");
      setGender("Male");
      setPhone("");
      setAddress("");
      setAadhaarNumber("");
      setClassId("");
      setFeePaid("");
      setFeeConcession("");
      setAdmissionFeeMonths("10");
    } catch (error) {
      console.log(error);
      showToast(error.response?.data?.message || "Unable to create student.", "error");
    } finally {
      setLoading(false);
    }
  };

  const createAdmissionPdf = () => {
    if (!admissionRecord) return null;

    const pdf = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4",
    });

    let yPosition = 20;
    const leftMargin = 20;
    const pageWidth = pdf.internal.pageSize.getWidth();
    const contentWidth = pageWidth - 2 * leftMargin;

    // Header - Title
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(18);
    pdf.setTextColor(15, 23, 42);
    pdf.text("STUDENT ADMISSION FORM", leftMargin, yPosition);
    yPosition += 10;

    // Horizontal line
    pdf.setDrawColor(200, 200, 200);
    pdf.line(leftMargin, yPosition, pageWidth - leftMargin, yPosition);
    yPosition += 8;

    // Section 1: Important Credentials
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(12);
    pdf.setTextColor(6, 182, 212);
    pdf.text("CREDENTIALS & IDENTIFICATION", leftMargin, yPosition);
    yPosition += 7;

    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(10);
    pdf.setTextColor(0, 0, 0);
    
    const credentials = [
      [`Student ID:`, `${admissionRecord.studentUniqueId || "Pending"}`],
      [`Login ID:`, `${admissionRecord.credentials?.loginId || "Pending"}`],
      [`Password:`, `${admissionRecord.credentials?.password || "Pending"}`],
    ];

    credentials.forEach(([label, value]) => {
      pdf.setFont("helvetica", "bold");
      pdf.text(label, leftMargin, yPosition);
      pdf.setFont("helvetica", "normal");
      pdf.text(value, leftMargin + 50, yPosition);
      yPosition += 6;
    });

    yPosition += 5;
    pdf.setDrawColor(200, 200, 200);
    pdf.line(leftMargin, yPosition, pageWidth - leftMargin, yPosition);
    yPosition += 8;

    // Section 2: Student Information
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(12);
    pdf.setTextColor(6, 182, 212);
    pdf.text("STUDENT INFORMATION", leftMargin, yPosition);
    yPosition += 7;

    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(10);
    pdf.setTextColor(0, 0, 0);

    const studentInfo = [
      [`Name:`, `${admissionRecord.name}`],
      [`Date of Birth:`, `${admissionRecord.dob}`],
      [`Gender:`, `${admissionRecord.gender}`],
      [`Phone:`, `${admissionRecord.phone}`],
      [`Aadhaar Number:`, `${admissionRecord.aadhaarNumber || "Not provided"}`],
      [`Address:`, `${admissionRecord.address || "Not provided"}`],
    ];

    studentInfo.forEach(([label, value]) => {
      pdf.setFont("helvetica", "bold");
      pdf.text(label, leftMargin, yPosition);
      pdf.setFont("helvetica", "normal");
      const splitText = pdf.splitTextToSize(value, contentWidth - 50);
      pdf.text(splitText, leftMargin + 50, yPosition);
      yPosition += 6;
    });

    yPosition += 5;
    pdf.setDrawColor(200, 200, 200);
    pdf.line(leftMargin, yPosition, pageWidth - leftMargin, yPosition);
    yPosition += 8;

    // Section 3: Parent Information
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(12);
    pdf.setTextColor(6, 182, 212);
    pdf.text("PARENT INFORMATION", leftMargin, yPosition);
    yPosition += 7;

    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(10);
    pdf.setTextColor(0, 0, 0);

    const parentInfo = [
      [`Father's Name:`, `${admissionRecord.fatherName}`],
      [`Father's Mobile:`, `${admissionRecord.fatherPhone || "Not provided"}`],
      [`Father's Email:`, `${admissionRecord.fatherEmail || "Not provided"}`],
      [`Mother's Name:`, `${admissionRecord.motherName}`],
      [`Mother's Mobile:`, `${admissionRecord.motherPhone || "Not provided"}`],
      [`Mother's Email:`, `${admissionRecord.motherEmail || "Not provided"}`],
    ];

    parentInfo.forEach(([label, value]) => {
      pdf.setFont("helvetica", "bold");
      pdf.text(label, leftMargin, yPosition);
      pdf.setFont("helvetica", "normal");
      pdf.text(value, leftMargin + 50, yPosition);
      yPosition += 6;
    });

    yPosition += 5;
    pdf.setDrawColor(200, 200, 200);
    pdf.line(leftMargin, yPosition, pageWidth - leftMargin, yPosition);
    yPosition += 8;

    // Section 4: Academic Details & Fees
    pdf.setFont("helvetica", "bold");
    pdf.setFontSize(12);
    pdf.setTextColor(6, 182, 212);
    pdf.text("ACADEMIC DETAILS & FEES", leftMargin, yPosition);
    yPosition += 7;

    pdf.setFont("helvetica", "normal");
    pdf.setFontSize(10);
    pdf.setTextColor(0, 0, 0);

    const academicInfo = [
      [`Class:`, `${admissionRecord.className}`],
      [`Tuition Fee (Annual):`, `₹${Number(admissionRecord.tuitionFee).toLocaleString()}`],
      [`Transport Fee (Annual):`, `₹${Number(admissionRecord.transportFee).toLocaleString()}`],
      [`Total Annual Fee:`, `₹${Number(admissionRecord.totalFee).toLocaleString()}`],
      [`Fee Paid:`, `₹${Number(admissionRecord.feePaid).toLocaleString()}`],
      [`Fee Concession:`, `₹${Number(admissionRecord.feeConcession).toLocaleString()}`],
      [`Net Payable Fee:`, `₹${Number(Math.max(0, Number(admissionRecord.totalFee) - Number(admissionRecord.feeConcession))).toLocaleString()}`],
      [`Balance Fee:`, `₹${Number(admissionRecord.balanceFee).toLocaleString()}`],
      [`Monthly Installment (${admissionRecord.feeMonths} months):`, `₹${Number(admissionRecord.monthlyFee).toLocaleString()}`],
    ];

    academicInfo.forEach(([label, value]) => {
      pdf.setFont("helvetica", "bold");
      pdf.text(label, leftMargin, yPosition);
      pdf.setFont("helvetica", "bold");
      pdf.setTextColor(6, 182, 212);
      pdf.text(value, leftMargin + 50, yPosition);
      pdf.setTextColor(0, 0, 0);
      yPosition += 6;
    });

    yPosition += 5;

    // Footer
    pdf.setFont("helvetica", "italic");
    pdf.setFontSize(9);
    pdf.setTextColor(120, 113, 108);
    pdf.text(`Admission Date: ${admissionRecord.admittedAt}`, leftMargin, yPosition);
    pdf.text(`Document generated on: ${new Date().toLocaleString()}`, leftMargin, yPosition + 5);

    return pdf;
  };

  const downloadAdmissionPdf = () => {
    const pdf = createAdmissionPdf();
    if (pdf) pdf.save(`${admissionRecord.studentUniqueId || "student"}-admission.pdf`);
  };

  const printAdmissionDetails = () => {
    const pdf = createAdmissionPdf();
    if (!pdf) return;
    pdf.autoPrint();
    window.open(pdf.output("bloburl"), "_blank", "noopener,noreferrer");
  };

  async function fetchStudents() {
    try {
      const token = sessionStorage.getItem("token");

      const response = await axios.get(
        "/api/auth/students",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      const studentList = Array.isArray(response.data)
        ? response.data
        : response.data?.students || response.data?.data || [];

      setStudents(studentList);
      return studentList;
    } catch (error) {
      console.log(error);
      showToast(error.response?.data?.message || "Unable to load students.", "error");
      return null;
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

  const handleEditStudent = (student) => {
    setEditingStudentId(student._id);
    setName(student.name);
    setEmail(student.email);
    setAadhaarNumber(student.aadhaarNumber || "");
  };

  const handleUpdateStudent = async () => {
    try {
      const token = sessionStorage.getItem("token");

      await axios.put(
        `/api/auth/student/${editingStudentId}`,
        {
          name,
          email,
          aadhaarNumber,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      fetchStudents();
      setEditingStudentId(null);
      setName("");
      setEmail("");
      setPassword("");
      setAadhaarNumber("");
    } catch (error) {
      console.log(error);
    }
  };

  const handleDeleteStudent = async (id) => {
    try {
      const token = sessionStorage.getItem("token");

      await axios.delete(`/api/auth/student/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      fetchStudents();
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchStudents();
    fetchClasses();
  }, []);

  const filteredStudents = students.filter((student) => {
    const matchesName = student.name
      .toLowerCase()
      .includes(searchStudent.toLowerCase());
    const matchesClass =
      filterClass === "" || student.classId?._id === filterClass;
    return matchesName && matchesClass;
  });

  return (
    <div className="flex min-h-screen bg-slate-100">
      <Sidebar />

      <div className="flex-1">
        <Navbar />

        <main className="bg-[linear-gradient(180deg,#f8fafc_0%,#f1f5f9_100%)] p-4 md:p-6 lg:p-8">
          <ModulePageHeader
            eyebrow="Students"
            title="Student Admission"
            subtitle="Complete the required details once. The class, Student ID, and login details are created automatically."
            icon={BookOpen}
            badgeLabel="Learners"
          />

          <section className="grid gap-6 xl:grid-cols-[minmax(0,420px)_minmax(0,1fr)]">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)] md:p-6">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-slate-900 text-white">
                  <Users size={18} />
                </div>
                <div>
                  <h2 className="text-lg font-semibold text-slate-900">
                    {editingStudentId ? "Update Student" : "Add New Student"}
                  </h2>
                  <p className="text-sm text-slate-500">
                    {editingStudentId
                      ? "Modify enrollment details for an existing student."
                      : "Create a new student profile for your school."}
                  </p>
                </div>
              </div>

              <div className="mt-5 rounded-2xl border border-cyan-100 bg-cyan-50/70 p-4 text-sm text-cyan-950">
                <p className="font-bold">Simple admission process</p>
                <p className="mt-1 text-cyan-800">Fields marked with <span className="font-bold">*</span> are required. Student and parent login details are generated automatically when needed.</p>
              </div>

              <div className="mt-5 grid gap-4">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-400">Student details</p>
                <label className="grid gap-2 text-sm font-medium text-slate-700">
                  Student Name <span className="text-cyan-600">*</span>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 outline-none transition duration-200 focus:border-slate-300 focus:bg-white focus:ring-4 focus:ring-slate-200"
                    placeholder="Enter student name"
                  />
                </label>

                <div className="rounded-2xl border border-indigo-100 bg-indigo-50/60 p-4">
                  <p className="text-sm font-bold text-indigo-900">Student login details</p>
                  <p className="mt-1 text-xs text-indigo-700">Enter these if you want custom credentials. Leave blank to generate them automatically from the Student ID.</p>
                  <div className="mt-3 grid gap-4 sm:grid-cols-2">
                    <label className="grid gap-2 text-sm font-medium text-slate-700">
                      Email
                      <input
                        type="email"
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        placeholder="student@example.com"
                        className="w-full rounded-xl border border-indigo-100 bg-white px-3 py-2.5 outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100"
                      />
                    </label>
                    <label className="grid gap-2 text-sm font-medium text-slate-700">
                      Password
                      <input
                        type="password"
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        placeholder="Leave blank to generate"
                        className="w-full rounded-xl border border-indigo-100 bg-white px-3 py-2.5 outline-none focus:border-indigo-400 focus:ring-4 focus:ring-indigo-100"
                      />
                    </label>
                  </div>
                </div>

                <p className="pt-2 text-xs font-bold uppercase tracking-[0.2em] text-slate-400">Family details</p>
                <label className="grid gap-2 text-sm font-medium text-slate-700">
                  Father&apos;s Name <span className="text-cyan-600">*</span>
                  <input
                    type="text"
                    value={fatherName}
                    onChange={(e) => setFatherName(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 outline-none transition duration-200 focus:border-slate-300 focus:bg-white focus:ring-4 focus:ring-slate-200"
                    placeholder="Enter father's name"
                  />
                </label>

                <label className="grid gap-2 text-sm font-medium text-slate-700">
                  Mother&apos;s Name <span className="text-cyan-600">*</span>
                  <input
                    type="text"
                    value={motherName}
                    onChange={(e) => setMotherName(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 outline-none transition duration-200 focus:border-slate-300 focus:bg-white focus:ring-4 focus:ring-slate-200"
                    placeholder="Enter mother's name"
                  />
                </label>

                <div className="grid gap-4 rounded-2xl border border-violet-100 bg-violet-50/60 p-4 md:grid-cols-2">
                  <label className="grid gap-2 text-sm font-medium text-slate-700">
                    Father&apos;s Mobile
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={10}
                      value={fatherPhone}
                      onChange={(event) => setFatherPhone(event.target.value.replace(/\D/g, ""))}
                      placeholder="10-digit mobile number"
                      className="w-full rounded-xl border border-violet-100 bg-white px-3 py-2.5 outline-none focus:border-violet-400 focus:ring-4 focus:ring-violet-100"
                    />
                  </label>
                  <label className="grid gap-2 text-sm font-medium text-slate-700">
                    Father&apos;s Email
                    <input
                      type="email"
                      value={fatherEmail}
                      onChange={(event) => setFatherEmail(event.target.value)}
                      placeholder="father@example.com"
                      className="w-full rounded-xl border border-violet-100 bg-white px-3 py-2.5 outline-none focus:border-violet-400 focus:ring-4 focus:ring-violet-100"
                    />
                  </label>
                  <label className="grid gap-2 text-sm font-medium text-slate-700">
                    Mother&apos;s Mobile
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={10}
                      value={motherPhone}
                      onChange={(event) => setMotherPhone(event.target.value.replace(/\D/g, ""))}
                      placeholder="10-digit mobile number"
                      className="w-full rounded-xl border border-violet-100 bg-white px-3 py-2.5 outline-none focus:border-violet-400 focus:ring-4 focus:ring-violet-100"
                    />
                  </label>
                  <label className="grid gap-2 text-sm font-medium text-slate-700">
                    Mother&apos;s Email
                    <input
                      type="email"
                      value={motherEmail}
                      onChange={(event) => setMotherEmail(event.target.value)}
                      placeholder="mother@example.com"
                      className="w-full rounded-xl border border-violet-100 bg-white px-3 py-2.5 outline-none focus:border-violet-400 focus:ring-4 focus:ring-violet-100"
                    />
                  </label>
                  <p className="text-xs text-violet-800 md:col-span-2">Both parent emails can log in using the same password as the student.</p>
                </div>

                <div className="grid gap-4 md:grid-cols-2">
                  <label className="grid gap-2 text-sm font-medium text-slate-700">
                    Date of Birth <span className="text-cyan-600">*</span>
                    <input
                      type="date"
                      value={dob}
                      onChange={(e) => setDob(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 outline-none transition duration-200 focus:border-slate-300 focus:bg-white focus:ring-4 focus:ring-slate-200"
                    />
                  </label>

                  <label className="grid gap-2 text-sm font-medium text-slate-700">
                    Gender
                    <select
                      value={gender}
                      onChange={(e) => setGender(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 outline-none transition duration-200 focus:border-slate-300 focus:bg-white focus:ring-4 focus:ring-slate-200"
                    >
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </label>
                </div>

                <label className="grid gap-2 text-sm font-medium text-slate-700">
                  Phone Number <span className="text-cyan-600">*</span>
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
                  Address
                  <textarea
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    rows={3}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 outline-none transition duration-200 focus:border-slate-300 focus:bg-white focus:ring-4 focus:ring-slate-200"
                    placeholder="Enter address"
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

                <p className="pt-2 text-xs font-bold uppercase tracking-[0.2em] text-slate-400">Enrollment and fees</p>
                <label className="grid gap-2 text-sm font-medium text-slate-700">
                  Assign to Class <span className="text-cyan-600">*</span>
                  <select
                    value={classId}
                    onChange={(e) => {
                      const nextClassId = e.target.value;
                      const nextClass = classes.find((item) => item._id === nextClassId);
                      setClassId(nextClassId);
                      setAdmissionFeeMonths(String(nextClass?.feeMonths || 10));
                    }}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 outline-none transition duration-200 focus:border-slate-300 focus:bg-white focus:ring-4 focus:ring-slate-200"
                  >
                    <option value="">Select class *</option>
                    {classes.map((cls) => (
                      <option key={cls._id} value={cls._id}>
                        {cls.className} - {cls.section}
                      </option>
                    ))}
                  </select>
                </label>

                <div className="rounded-2xl border border-cyan-100 bg-cyan-50/60 p-4">
                  <div className="mb-3 flex items-center gap-2 text-sm font-bold text-cyan-900">
                    <CreditCard size={16} />
                    Fee Details
                  </div>
                  <div className="grid gap-4 sm:grid-cols-3">
                    <label className="grid gap-2 text-sm font-medium text-slate-700">
                      Total Fee
                      <input
                        type="number"
                        min="0"
                        value={classTotalAnnualFee}
                        readOnly
                        placeholder="Select class first"
                        className="w-full rounded-xl border border-cyan-100 bg-white px-3 py-2.5 outline-none focus:border-cyan-400 focus:ring-4 focus:ring-cyan-100"
                      />
                    </label>
                    <label className="grid gap-2 text-sm font-medium text-slate-700">
                      Annual Bus / Travel Fee
                      <input
                        type="number"
                        value={classTransportFee}
                        readOnly
                        className="w-full rounded-xl border border-cyan-100 bg-white px-3 py-2.5 outline-none"
                      />
                    </label>
                    <label className="grid gap-2 text-sm font-medium text-slate-700">
                      Fee Paid
                      <input
                        type="number"
                        min="0"
                        value={feePaid}
                        onChange={(event) => setFeePaid(event.target.value)}
                        placeholder="0"
                        className="w-full rounded-xl border border-cyan-100 bg-white px-3 py-2.5 outline-none focus:border-cyan-400 focus:ring-4 focus:ring-cyan-100"
                      />
                    </label>
                    <label className="grid gap-2 text-sm font-medium text-slate-700">
                      Fee Concession
                      <input
                        type="number"
                        min="0"
                        max={classTotalAnnualFee || undefined}
                        value={feeConcession}
                        onChange={(event) => setFeeConcession(event.target.value)}
                        placeholder="0"
                        className="w-full rounded-xl border border-cyan-100 bg-white px-3 py-2.5 outline-none focus:border-cyan-400 focus:ring-4 focus:ring-cyan-100"
                      />
                    </label>
                    <label className="grid gap-3 text-sm font-medium text-slate-700 sm:col-span-3">
                      <div className="flex items-center gap-2">
                        <CreditCard size={16} className="text-cyan-600" />
                        <span>Billing Pattern (Fee Months)</span>
                      </div>
                      <span className="grid grid-cols-4 gap-2 sm:grid-cols-6">
                        {Array.from({ length: 12 }, (_, index) => index + 1).map((months) => {
                          const selected = Number(admissionFeeMonths) === months;

                          return (
                            <button
                              key={months}
                              type="button"
                              onClick={() => setAdmissionFeeMonths(String(months))}
                              className={`rounded-lg border-2 px-2.5 py-2 text-sm font-semibold transition duration-200 ${
                                selected
                                  ? "border-cyan-600 bg-gradient-to-br from-cyan-600 to-cyan-700 text-white shadow-lg shadow-cyan-300/50"
                                  : "border-slate-200 bg-slate-50 text-slate-700 hover:border-cyan-300 hover:bg-cyan-50 hover:shadow-md hover:shadow-cyan-100/30"
                              }`}
                            >
                              {months}
                              <span className="ml-0.5 text-[10px] font-medium">mo</span>
                            </button>
                          );
                        })}
                      </span>
                      <span className="text-xs font-normal text-slate-500">Select the billing cycle for student fee payments.</span>
                    </label>
                  </div>
                  <p className="mt-3 text-xs text-cyan-800">
                    Total annual: ₹{classTotalAnnualFee.toLocaleString()} · Payable: ₹{payableFee.toLocaleString()} · Balance: ₹{balanceFee.toLocaleString()} · Monthly ({selectedFeeMonths} months): ₹{monthlyFee.toFixed(2)}
                  </p>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={
                      editingStudentId
                        ? handleUpdateStudent
                        : handleCreateStudent
                    }
                    disabled={loading}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-slate-900 px-4 py-2.5 text-sm font-semibold text-white shadow-[0_12px_24px_-14px_rgba(15,23,42,0.8)] transition duration-200 hover:-translate-y-0.5 hover:bg-slate-800 disabled:cursor-not-allowed disabled:bg-slate-400"
                  >
                    <PlusCircle size={16} />
                    {loading ? "Saving..." : editingStudentId ? "Update Student" : "Complete Admission"}
                  </button>

                  {!editingStudentId ? (
                    <button
                      type="button"
                      onClick={clearAdmissionForm}
                      className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-600 transition hover:border-slate-300 hover:bg-slate-50"
                    >
                      Clear Form
                    </button>
                  ) : null}

                  {editingStudentId ? (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingStudentId(null);
                        setName("");
                        setEmail("");
                        setPassword("");
                        setAadhaarNumber("");
                      }}
                      className="inline-flex items-center justify-center rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition duration-200 hover:-translate-y-0.5 hover:border-slate-300 hover:bg-slate-50"
                    >
                      Cancel
                    </button>
                  ) : null}
                </div>

                {generatedCredentials ? (
                  <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
                    <p className="text-sm font-bold text-emerald-800">Admission complete</p>
                    <p className="mt-1 text-xs text-emerald-700">Use these same credentials for the student and parent.</p>
                    <div className="mt-3 grid gap-2 text-sm text-emerald-950 sm:grid-cols-2">
                      <p><span className="font-semibold">Login ID:</span> {generatedCredentials.loginId}</p>
                      <p><span className="font-semibold">Password:</span> {generatedCredentials.password}</p>
                    </div>
                    <div className="mt-4 flex flex-wrap gap-2">
                      <button
                        type="button"
                        onClick={printAdmissionDetails}
                        className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-white px-3 py-2 text-sm font-semibold text-emerald-800 transition hover:bg-emerald-100"
                      >
                        <Printer size={16} />
                        Print Details
                      </button>
                      <button
                        type="button"
                        onClick={copyCredentials}
                        className="inline-flex items-center gap-2 rounded-xl border border-emerald-200 bg-white px-3 py-2 text-sm font-semibold text-emerald-800 transition hover:bg-emerald-100"
                      >
                        Copy Login Details
                      </button>
                      <button
                        type="button"
                        onClick={downloadAdmissionPdf}
                        className="inline-flex items-center gap-2 rounded-xl bg-emerald-700 px-3 py-2 text-sm font-semibold text-white transition hover:bg-emerald-800"
                      >
                        <FileDown size={16} />
                        Download PDF
                      </button>
                    </div>
                  </div>
                ) : null}
              </div>
            </div>

            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-[0_18px_40px_-24px_rgba(15,23,42,0.5)] md:p-6">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-lg font-semibold text-slate-900">
                    All Students
                  </h2>
                  <p className="text-sm text-slate-500">
                    {students.length} registered student{students.length === 1 ? "" : "s"}. Search or filter by class.
                  </p>
                </div>

                <div className="grid gap-3 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
                  <div className="relative w-full">
                    <Search
                      size={16}
                      className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
                    />
                    <input
                      type="text"
                      placeholder="Search students..."
                      value={searchStudent}
                      onChange={(e) => setSearchStudent(e.target.value)}
                      className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-sm text-slate-700 outline-none transition duration-200 focus:border-slate-300 focus:bg-white focus:ring-4 focus:ring-slate-200"
                    />
                  </div>

                  <select
                    value={filterClass}
                    onChange={(e) => setFilterClass(e.target.value)}
                    className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 px-3 text-sm text-slate-700 outline-none transition duration-200 focus:border-slate-300 focus:bg-white focus:ring-4 focus:ring-slate-200"
                  >
                    <option value="">All Classes</option>
                    {classes.map((cls) => (
                      <option key={cls._id} value={cls._id}>
                        {cls.className} - {cls.section}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {filteredStudents.length > 0 ? (
                <div className="mt-5 overflow-x-auto rounded-2xl border border-slate-200 bg-slate-50 p-2">
                  <table className="min-w-full text-left text-sm">
                    <thead className="bg-slate-100 text-slate-600">
                      <tr>
                        <th className="px-4 py-3 font-semibold">Student</th>
                        <th className="px-4 py-3 font-semibold">Student ID</th>
                        <th className="px-4 py-3 font-semibold">Roll No.</th>
                        <th className="px-4 py-3 font-semibold">Email</th>
                        <th className="px-4 py-3 font-semibold">Class</th>
                        <th className="px-4 py-3 font-semibold">Aadhaar No.</th>
                        <th className="px-4 py-3 font-semibold">Class Teacher Mobile</th>
                        <th className="px-4 py-3 font-semibold">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 bg-white">
                      {filteredStudents.map((student) => (
                        <tr
                          key={student._id}
                          className="transition duration-200 hover:bg-slate-50/80"
                        >
                          <td className="px-4 py-3 font-semibold text-slate-800">
                            {student.name}
                          </td>
                          <td className="px-4 py-3 font-mono text-xs font-semibold text-indigo-700">
                            {student.studentUniqueId || "Pending"}
                          </td>
                          <td className="px-4 py-3 text-slate-600">
                            {student.rollNo || "Pending"}
                          </td>
                          <td className="px-4 py-3 text-slate-600">
                            {student.email}
                          </td>
                          <td className="px-4 py-3 text-slate-600">
                            {student.classId
                              ? `${student.classId.className} - ${student.classId.section}`
                              : "Unassigned"}
                          </td>
                          <td className="px-4 py-3 font-mono text-xs text-slate-600">
                            {student.aadhaarNumber || "Not provided"}
                          </td>
                          <td className="px-4 py-3 text-slate-600">
                            {student.classId?.classTeacher?.phone || "Not provided"}
                          </td>
                          <td className="px-4 py-3">
                            <div className="flex min-w-39 flex-nowrap gap-2">
                              <button
                                type="button"
                                onClick={() => handleEditStudent(student)}
                                title="Edit student"
                                className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-amber-500 px-2.5 text-xs font-semibold text-white transition duration-200 hover:-translate-y-0.5 hover:bg-amber-600 sm:px-3"
                              >
                                <PencilLine size={14} />
                                <span className="hidden sm:inline">Edit</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedStudent(student);
                                  setShowResetModal(true);
                                }}
                                title="Reset student password"
                                className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-blue-600 px-2.5 text-xs font-semibold text-white transition duration-200 hover:-translate-y-0.5 hover:bg-blue-700 sm:px-3"
                              >
                                <LockKeyhole size={14} />
                                <span className="hidden sm:inline">Reset Password</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => handleDeleteStudent(student._id)}
                                title="Delete student"
                                className="inline-flex h-9 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-rose-600 px-2.5 text-xs font-semibold text-white transition duration-200 hover:-translate-y-0.5 hover:bg-rose-700 sm:px-3"
                              >
                                <Trash2 size={14} />
                                <span className="hidden sm:inline">Delete</span>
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
                    {students.length === 0 ? "No registered students yet" : "No students matched"}
                  </h3>
                  <p className="mt-1 text-sm text-slate-500">
                    {students.length === 0
                      ? "Complete an admission form and the student will appear here automatically."
                      : "Try a different search term or clear the class filter."}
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
    setSelectedStudent(null);
  }}
  userId={selectedStudent?._id}
  userName={selectedStudent?.name}
/>
      </div>
    </div>
  );
};

export default Students;
