import { useState, useEffect } from "react";
import axios from "axios";

const Schools = () => {
  const [schoolName, setSchoolName] = useState("");
  const [address, setAddress] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");

  const [schools, setSchools] = useState([]);
  const [editingSchoolId, setEditingSchoolId] = useState(null);
  const [isEditing, setIsEditing] = useState(false);

  const handleCreateSchool = async () => {
    try {
      const token = localStorage.getItem("token");

      const response = await axios.post(
        "http://localhost:5000/api/schools/create",
        {
          schoolName,
          address,
          phone,
          email,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      console.log(response.data);

      fetchSchools();

      setSchoolName("");
      setAddress("");
      setPhone("");
      setEmail("");
      setPrincipalName("");
    } catch (error) {
      console.log(error);
    }
  };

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

  useEffect(() => {
    fetchSchools();
  }, []);

  const handleDeleteSchool = async (id) => {
    try {
      const confirmDelete = window.confirm(
        "Are you sure you want to delete this school?",
      );

      if (!confirmDelete) return;

      const token = localStorage.getItem("token");

      await axios.delete(`http://localhost:5000/api/schools/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      fetchSchools();
    } catch (error) {
      console.log(error);
    }
  };

  const handleEditSchool = (school) => {
    setSchoolName(school.schoolName);
    setAddress(school.address);
    setPhone(school.phone);
    setEmail(school.email);

    setEditingSchoolId(school._id);
    setIsEditing(true);
  };

  const handleUpdateSchool = async () => {
    try {
      const token = localStorage.getItem("token");

      await axios.put(
        `http://localhost:5000/api/schools/${editingSchoolId}`,
        {
          schoolName,
          address,
          phone,
          email,
          principalName,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      fetchSchools();

      setSchoolName("");
      setAddress("");
      setPhone("");
      setEmail("");

      setEditingSchoolId(null);
      setIsEditing(false);
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div className="p-6">
      <h1 className="text-2xl font-bold mb-6">School Management</h1>

      <form className="bg-white p-6 rounded-lg shadow">
        <div className="mb-4">
          <label>School Name</label>
          <input
            type="text"
            value={schoolName}
            onChange={(e) => setSchoolName(e.target.value)}
            className="w-full border p-2 rounded"
          />
        </div>

        <div className="mb-4">
          <label>Address</label>
          <input
            type="text"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="w-full border p-2 rounded"
          />
        </div>

        <div className="mb-4">
          <label>Phone Number</label>
          <input
            type="text"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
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

        <button
          type="button"
          onClick={isEditing ? handleUpdateSchool : handleCreateSchool}
          className="bg-indigo-600 text-white px-4 py-2 rounded"
        >
          {isEditing ? "Update School" : "Create School"}
        </button>

        {isEditing && (
          <button
            type="button"
            onClick={() => {
              setSchoolName("");
              setAddress("");
              setPhone("");
              setEmail("");

              setEditingSchoolId(null);
              setIsEditing(false);
            }}
            className="bg-gray-500 text-white px-4 py-2 rounded ml-2"
          >
            Cancel
          </button>
        )}
      </form>

      <div className="mt-6">
        <h2 className="text-xl font-bold mb-4">All Schools</h2>

        {schools.map((school) => (
          <div key={school._id} className="bg-white p-4 rounded shadow mb-3">
            <h3 className="font-bold">{school.schoolName}</h3>

            <p>{school.email}</p>

            <p>{school.phone}</p>

            <p>{school.address}</p>

            <div className="mt-2 space-x-2">
              <button
                onClick={() => handleEditSchool(school)}
                className="bg-yellow-500 hover:bg-yellow-600 text-white px-3 py-1 rounded"
              >
                Edit
              </button>

              <button
                onClick={() => handleDeleteSchool(school._id)}
                className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded"
              >
                Delete
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default Schools;
