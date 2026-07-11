import { useState } from "react";
import axios from "axios";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";

const ApplyLeave = () => {
  const [formData, setFormData] = useState({
    leaveType: "",
    fromDate: "",
    toDate: "",
    reason: "",
  });

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    const { leaveType, fromDate, toDate, reason } = formData;

    if (!leaveType || !fromDate || !toDate || !reason) {
      return window.alert("Please fill all fields");
    }

    try {
      const token = localStorage.getItem("token");

      await axios.post(
        "http://localhost:5000/api/leaves/apply",
        formData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      window.alert("Leave applied successfully");

      setFormData({
        leaveType: "",
        fromDate: "",
        toDate: "",
        reason: "",
      });
    } catch (error) {
      console.error(error);
      window.alert(
        error.response?.data?.message || "Failed to apply leave"
      );
    }
  };

  return (
    <div className="flex min-h-screen">
      <Sidebar />

      <div className="flex-1">
        <Navbar />

        <div className="p-6">
          <div className="mb-6">
            <h1 className="text-3xl font-bold">Apply Leave</h1>

            <p className="text-gray-500 mt-1">
              Submit your leave request.
            </p>
          </div>

          <div className="bg-white rounded-lg shadow p-6 max-w-2xl">
            <form onSubmit={handleSubmit} className="space-y-5">

              <div>
                <label className="block mb-2 font-medium">
                  Leave Type
                </label>

                <select
                  name="leaveType"
                  value={formData.leaveType}
                  onChange={handleChange}
                  className="w-full border rounded px-3 py-2"
                >
                  <option value="">Select Leave Type</option>
                  <option value="Sick Leave">Sick Leave</option>
                  <option value="Casual Leave">Casual Leave</option>
                  <option value="Medical Leave">Medical Leave</option>
                  <option value="Emergency Leave">Emergency Leave</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">

                <div>
                  <label className="block mb-2 font-medium">
                    From Date
                  </label>

                  <input
                    type="date"
                    name="fromDate"
                    value={formData.fromDate}
                    onChange={handleChange}
                    className="w-full border rounded px-3 py-2"
                  />
                </div>

                <div>
                  <label className="block mb-2 font-medium">
                    To Date
                  </label>

                  <input
                    type="date"
                    name="toDate"
                    value={formData.toDate}
                    onChange={handleChange}
                    className="w-full border rounded px-3 py-2"
                  />
                </div>

              </div>

              <div>
                <label className="block mb-2 font-medium">
                  Reason
                </label>

                <textarea
                  name="reason"
                  rows="4"
                  value={formData.reason}
                  onChange={handleChange}
                  placeholder="Enter reason for leave..."
                  className="w-full border rounded px-3 py-2"
                />
              </div>

              <button
                type="submit"
                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2 rounded"
              >
                Apply Leave
              </button>

            </form>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ApplyLeave;