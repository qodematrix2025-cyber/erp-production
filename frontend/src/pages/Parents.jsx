import { useState, useEffect } from "react";
import axios from "axios";
import Sidebar from "../components/layout/Sidebar";
import Navbar from "../components/layout/Navbar";

const Parents = () => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [parents, setParents] = useState([]);
  const [editingParentId, setEditingParentId] = useState(null);
  const [searchParent, setSearchParent] = useState("");

  const handleCreateParent = async () => {
    try {
      const token = localStorage.getItem("token");

      const response = await axios.post(
        "http://localhost:5000/api/auth/create-parent",
        {
          name,
          email,
          password,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      console.log(response.data);

      fetchParents();

      setName("");
      setEmail("");
      setPassword("");
    } catch (error) {
      console.log(error);
    }
  };

  const fetchParents = async () => {
    try {
      const token = localStorage.getItem("token");

      const response = await axios.get(
        "http://localhost:5000/api/auth/parents",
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

  const handleEditParent = (parent) => {
    setEditingParentId(parent._id);
    setName(parent.name);
    setEmail(parent.email);
  };

  const handleUpdateParent = async () => {
    try {
      const token = localStorage.getItem("token");

      await axios.put(
        `http://localhost:5000/api/auth/parent/${editingParentId}`,
        {
          name,
          email,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      fetchParents();

      setEditingParentId(null);
      setName("");
      setEmail("");
      setPassword("");
    } catch (error) {
      console.log(error);
    }
  };

  const handleDeleteParent = async (id) => {
    try {
      const token = localStorage.getItem("token");

      await axios.delete(`http://localhost:5000/api/auth/parent/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      fetchParents();
    } catch (error) {
      console.log(error);
    }
  };

  useEffect(() => {
    fetchParents();
  }, []);

  const filteredParents = parents.filter((parent) =>
    parent.name.toLowerCase().includes(searchParent.toLowerCase()),
  );

  return (
    <div className="flex min-h-screen">
      <Sidebar />

      <div className="flex-1">
        <Navbar />
        <div className="p-6">
          <h1 className="text-2xl font-bold mb-6">Parent Management</h1>

          <form className="bg-white p-6 rounded-lg shadow">
            <div className="mb-4">
              <label>Parent Name</label>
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

            <button
              type="button"
              onClick={
                editingParentId ? handleUpdateParent : handleCreateParent
              }
              className="bg-indigo-600 text-white px-4 py-2 rounded"
            >
              {editingParentId ? "Update Parent" : "Create Parent"}
            </button>
          </form>

          <div className="mt-6">
            <div className="flex justify-end mb-4">
              <input
                type="text"
                placeholder="Search Parent..."
                value={searchParent}
                onChange={(e) => setSearchParent(e.target.value)}
                className="border rounded-lg p-2 w-72"
              />
            </div>
            <h2 className="text-xl font-bold mb-4">All Parents</h2>
           {filteredParents.map((parent) => (
              <div
                key={parent._id}
                className="bg-white p-4 rounded shadow mb-3"
              >
                <h3 className="font-bold">{parent.name}</h3>

                <p>{parent.email}</p>

                <p>{parent.role}</p>

                <button
                  onClick={() => handleEditParent(parent)}
                  className="bg-yellow-500 text-white px-3 py-1 rounded mt-2 mr-2"
                >
                  Edit
                </button>

                <button
                  onClick={() => handleDeleteParent(parent._id)}
                  className="bg-red-500 text-white px-3 py-1 rounded mt-2"
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Parents;
