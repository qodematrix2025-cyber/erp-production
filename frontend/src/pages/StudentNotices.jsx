import { useEffect, useState } from "react";
import axios from "axios";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";

const StudentNotices = () => {
  const [notices, setNotices] = useState([]);

  useEffect(() => {
    fetchNotices();
  }, []);

  const fetchNotices = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.get(
        "http://localhost:5000/api/notices",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setNotices(res.data.notices);
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div className="flex min-h-screen">
      <Sidebar />

      <div className="flex-1">
        <Navbar />

        <div className="p-6">
          <h1 className="text-3xl font-bold mb-6">
            Notice Board
          </h1>

          <div className="space-y-4">

            {notices.map((notice) => (

              <div
                key={notice._id}
                className="bg-white rounded-lg shadow p-5"
              >

                <h2 className="text-xl font-bold">
                  {notice.title}
                </h2>

                <p className="text-gray-600 mt-2">
                  {notice.description}
                </p>

                <div className="flex gap-6 mt-4 text-sm text-gray-500">

                  <p>
                    <span className="font-semibold">
                      Audience:
                    </span>{" "}
                    <span className="capitalize">
                      {notice.audience}
                    </span>
                  </p>

                  <p>
                    <span className="font-semibold">
                      Posted By:
                    </span>{" "}
                    {notice.postedBy?.name}
                  </p>

                  <p>
                    <span className="font-semibold">
                      Date:
                    </span>{" "}
                    {new Date(
                      notice.createdAt
                    ).toLocaleDateString("en-GB", {
                      day: "2-digit",
                      month: "short",
                      year: "numeric",
                    })}
                  </p>

                </div>

              </div>

            ))}

            {notices.length === 0 && (
              <div className="bg-white rounded-lg shadow p-8 text-center text-gray-500">
                No notices available.
              </div>
            )}

          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentNotices;