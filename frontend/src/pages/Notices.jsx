import { useEffect, useState } from "react";
import axios from "axios";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";

const Notices = () => {
  const [notices, setNotices] = useState([]);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [audience, setAudience] = useState("all");

  useEffect(() => {
    fetchNotices();
  }, []);

  const fetchNotices = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.get("http://localhost:5000/api/notices", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setNotices(res.data.notices);
    } catch (error) {
      console.log(error);
    }
  };

  const handleCreateNotice = async () => {
    try {
      const token = localStorage.getItem("token");

      await axios.post(
        "http://localhost:5000/api/notices/create",
        {
          title,
          description,
          audience,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      fetchNotices();

      setTitle("");
      setDescription("");
      setAudience("all");
    } catch (error) {
      console.log(error);
    }
  };

  const handleDeleteNotice = async (id) => {
    try {
      const token = localStorage.getItem("token");

      await axios.delete(`http://localhost:5000/api/notices/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      fetchNotices();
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
          <h1 className="text-3xl font-bold mb-6">Notice Board</h1>

          {/* Create Notice Form */}
          <div className="bg-white rounded-lg shadow p-6 mb-6">
            <h2 className="text-2xl font-semibold mb-5">Create Notice</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold mb-2">Title</label>

                <input
                  type="text"
                  placeholder="Enter notice title"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  className="border rounded-lg p-3 w-full"
                />
              </div>

              <div>
                <label className="block font-semibold mb-2">Audience</label>

                <select
                  value={audience}
                  onChange={(e) => setAudience(e.target.value)}
                  className="border rounded-lg p-3 w-full"
                >
                  <option value="all">All</option>
                  <option value="students">Students</option>
                  <option value="teachers">Teachers</option>
                  <option value="parents">Parents</option>
                </select>
              </div>
            </div>

            <div className="mt-4">
              <label className="block font-semibold mb-2">Description</label>

              <textarea
                rows="4"
                placeholder="Enter notice description..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="border rounded-lg p-3 w-full resize-none"
              />
            </div>

            <button
              onClick={handleCreateNotice}
              className="mt-5 bg-indigo-600 hover:bg-indigo-700 text-white px-6 py-3 rounded-lg"
            >
              Create Notice
            </button>
          </div>

          {/* Notice List */}
          <div className="space-y-4">
            {notices.map((notice) => (
              <div key={notice._id} className="bg-white rounded-lg shadow p-5">
                <div className="flex justify-between items-start">
                  <div>
                    <h2 className="text-xl font-bold">{notice.title}</h2>

                    <p className="text-gray-600 mt-2">{notice.description}</p>

                    <div className="flex gap-6 mt-4 text-sm text-gray-500">
                      <p>
                        <span className="font-semibold">Audience:</span>{" "}
                        <span className="capitalize">{notice.audience}</span>
                      </p>

                      <p>
                        <span className="font-semibold">Posted By:</span>{" "}
                        {notice.postedBy?.name}
                      </p>

                      <p>
                        <span className="font-semibold">Date:</span>{" "}
                        {new Date(notice.createdAt).toLocaleDateString(
                          "en-GB",
                          {
                            day: "2-digit",
                            month: "short",
                            year: "numeric",
                          },
                        )}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => handleDeleteNotice(notice._id)}
                    className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg"
                  >
                    Delete
                  </button>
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

export default Notices;
