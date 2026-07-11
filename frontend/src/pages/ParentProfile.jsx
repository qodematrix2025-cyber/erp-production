import { useEffect, useState } from "react";
import axios from "axios";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";

const ParentProfile = () => {
  const [child, setChild] = useState(null);
  const [relation, setRelation] = useState("");

  useEffect(() => {
    fetchChildProfile();
  }, []);

  const fetchChildProfile = async () => {
    try {
      const token = localStorage.getItem("token");

      const res = await axios.get(
        "http://localhost:5000/api/parents/my-child",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      setChild(res.data.child);
      setRelation(res.data.relation);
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
          <h1 className="text-3xl font-bold mb-6">Child Profile</h1>

          <div className="bg-white shadow rounded-lg p-8 max-w-2xl">
            <div className="mb-4">
              <h3 className="text-gray-500">Name</h3>
              <p className="text-xl font-semibold">{child?.name}</p>
            </div>

            <div className="mb-4">
              <h3 className="text-gray-500">Email</h3>
              <p className="text-xl font-semibold">{child?.email}</p>
            </div>

            <div className="mb-4">
              <h3 className="text-gray-500">Class</h3>

              <p className="text-xl font-semibold">{child?.className}</p>
            </div>

            <div className="mb-4">
              <h3 className="text-gray-500">Section</h3>

              <p className="text-xl font-semibold">{child?.section}</p>
            </div>

            <div className="mb-4">
              <h3 className="text-gray-500">School</h3>

              <p className="text-xl font-semibold">{child?.schoolName}</p>
            </div>
            <div className="mb-4">
              <h3 className="text-gray-500">Relation</h3>

              <p className="text-xl font-semibold capitalize">{relation}</p>
            </div>

            <div>
              <h3 className="text-gray-500 mb-2">Status</h3>

              <span
                className={`px-3 py-1 rounded-full text-sm font-semibold ${
                  child?.isActive
                    ? "bg-green-100 text-green-700"
                    : "bg-red-100 text-red-700"
                }`}
              >
                {child?.isActive ? "Active" : "Inactive"}
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ParentProfile;
