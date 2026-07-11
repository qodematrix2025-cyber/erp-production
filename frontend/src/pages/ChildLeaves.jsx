import { useState, useEffect } from "react";
import axios from "axios";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";

const ChildLeaves = () => {
  const [leaves, setLeaves] = useState([]);

  const fetchLeaves = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.get(
        "http://localhost:5000/api/leaves/child",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setLeaves(res.data.leaves);
    } catch (error) {
      console.error(error);
      window.alert("Failed to fetch child leave history");
    }
  };

  useEffect(() => {
    fetchLeaves();
  }, []);

  return (
    <div className="flex min-h-screen">
      <Sidebar />

      <div className="flex-1">
        <Navbar />

        <div className="p-6">

          <div className="mb-6">
            <h1 className="text-3xl font-bold">
              Child Leave History
            </h1>

            <p className="text-gray-500 mt-1">
              Total Leave Requests: {leaves.length}
            </p>
          </div>

          <div className="bg-white rounded-lg shadow p-4 overflow-x-auto">

            <h2 className="text-xl font-bold pb-4 border-b">
              Leave History
            </h2>

            <table className="w-full">

              <thead>
                <tr className="bg-gray-100">
                  <th className="p-3 text-center">#</th>
                  <th className="p-3 text-center">Leave Type</th>
                  <th className="p-3 text-center">From Date</th>
                  <th className="p-3 text-center">To Date</th>
                  <th className="p-3 text-center">Reason</th>
                  <th className="p-3 text-center">Status</th>
                </tr>
              </thead>

              <tbody>

                {leaves.length > 0 ? (

                  leaves.map((leave, index) => (

                    <tr
                      key={leave._id}
                      className="border-b hover:bg-gray-50"
                    >

                      <td className="p-3 text-center">
                        {index + 1}
                      </td>

                      <td className="p-3 text-center">
                        {leave.leaveType}
                      </td>

                      <td className="p-3 text-center">
                        {new Date(leave.fromDate).toLocaleDateString(
                          "en-GB",
                          {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          }
                        )}
                      </td>

                      <td className="p-3 text-center">
                        {new Date(leave.toDate).toLocaleDateString(
                          "en-GB",
                          {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          }
                        )}
                      </td>

                      <td className="p-3 text-center">
                        {leave.reason}
                      </td>

                      <td className="p-3 text-center">

                        {leave.status === "pending" && (
                          <span className="bg-yellow-100 text-yellow-700 px-3 py-1 rounded-full text-sm font-medium">
                            Pending
                          </span>
                        )}

                        {leave.status === "approved" && (
                          <span className="bg-green-100 text-green-700 px-3 py-1 rounded-full text-sm font-medium">
                            Approved
                          </span>
                        )}

                        {leave.status === "rejected" && (
                          <span className="bg-red-100 text-red-700 px-3 py-1 rounded-full text-sm font-medium">
                            Rejected
                          </span>
                        )}

                      </td>

                    </tr>

                  ))

                ) : (

                  <tr>
                    <td
                      colSpan="6"
                      className="p-8 text-center text-gray-500"
                    >
                      No leave history found.
                    </td>
                  </tr>

                )}

              </tbody>

            </table>

          </div>

        </div>
      </div>
    </div>
  );
};

export default ChildLeaves;