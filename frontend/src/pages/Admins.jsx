import { useState, useEffect } from "react";
import axios from "axios";

const Admins = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [schoolId, setSchoolId] = useState("");

  const [schools, setSchools] = useState([]);
  const [admins, setAdmins] = useState([]);
  const [editingAdminId, setEditingAdminId] = useState(null);
  const [isEditing, setIsEditing] = useState(false);

  const fetchSchools = async () => {
    try {
      const token = localStorage.getItem("token");

      const response = await axios.get("http://localhost:5000/api/schools", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setSchools(response.data);
    } catch (error) {
      console.log(error);
    }
  };

  const fetchAdmins = async () => {
    try {
      const token = localStorage.getItem("token");

      const response = await axios.get(
        "http://localhost:5000/api/auth/admins",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      setAdmins(response.data);
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchSchools();
    fetchAdmins();
  }, []);

  const handleCreateAdmin = async () => {
    try {
      const token = localStorage.getItem("token");

      const response = await axios.post(
        "http://localhost:5000/api/auth/create-admin",
        {
          name,
          email,
          password,
          schoolId,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      console.log(response.data);

      fetchAdmins();

      setName("");
      setEmail("");
      setPassword("");
      setSchoolId("");
    } catch (error) {
      console.log(error);
    }
  };

  const handleDeleteAdmin = async (id) => {
    try {
      const confirmDelete = window.confirm(
        "Are you sure you want to delete this Admin?",
      );

      if (!confirmDelete) return;
      const token = localStorage.getItem("token");

      await axios.delete(`http://localhost:5000/api/auth/admin/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      fetchAdmins();
    } catch (error) {
      console.log(error);
    }
  };

  const handleEditAdmin = (admin) => {
    setName(admin.name);
    setEmail(admin.email);
    setSchoolId(admin.schoolId?._id || "");

    setEditingAdminId(admin._id);
    setIsEditing(true);
  };

  const handleUpdateAdmin = async () => {
    try {
      const token = localStorage.getItem("token");

      await axios.put(
        `http://localhost:5000/api/auth/admin/${editingAdminId}`,
        {
          name,
          email,
          schoolId,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      fetchAdmins();

      setName("");
      setEmail("");
      setPassword("");
      setSchoolId("");

      setEditingAdminId(null);
      setIsEditing(false);
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">Admin Management</h1>

      <form className="bg-white p-6 rounded-lg shadow">
        <div className="mb-4">
          <label>Admin Name</label>
          <input
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="w-full border p-2 rounded"
          />
        </div>

        <div className="mb-4">
          <label>Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full border p-2 rounded"
          />
        </div>

        <div className="mb-4">
          <label>Password</label>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full border p-2 rounded"
          />
        </div>

        <div className="mb-4">
          <label>Select School</label>

          <select
            value={schoolId}
            onChange={(e) => setSchoolId(e.target.value)}
            className="w-full border p-2 rounded"
          >
            <option value="">Select School</option>

            {schools.map((school) => (
              <option key={school._id} value={school._id}>
                {school.schoolName}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={isEditing ? handleUpdateAdmin : handleCreateAdmin}
          className="bg-indigo-600 text-white px-4 py-2 rounded"
        >
          {isEditing ? "Update Admin" : "Create Admin"}
        </button>
        {isEditing && (
          <button
            type="button"
            onClick={() => {
              setName("");
              setEmail("");
              setPassword("");
              setSchoolId("");

              setEditingAdminId(null);
              setIsEditing(false);
            }}
            className="bg-gray-500 text-white px-4 py-2 rounded ml-2"
          >
            Cancel
          </button>
        )}
      </form>
      <div className="mt-8">
        <h2 className="text-xl font-bold mb-4">All Admins</h2>

        <table className="w-full border border-gray-300">
          <thead className="bg-gray-100">
            <tr>
              <th className="border p-2">Name</th>
              <th className="border p-2">Email</th>
              <th className="border p-2">School</th>
              <th className="border p-2">Action</th>
            </tr>
          </thead>

          <tbody>
            {admins.map((admin) => (
              <tr key={admin._id}>
                <td className="border p-2">{admin.name}</td>

                <td className="border p-2">{admin.email}</td>

                <td className="border p-2">
                  {admin.schoolId?.schoolName || "No School Assigned"}
                </td>

                <td className="border p-2 space-x-2">
                  <button
                    onClick={() => handleEditAdmin(admin)}
                    className="bg-yellow-500 text-white px-3 py-1 rounded"
                  >
                    Edit
                  </button>

                  <button
                    onClick={() => handleDeleteAdmin(admin._id)}
                    className="bg-red-600 text-white px-3 py-1 rounded"
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default Admins;
