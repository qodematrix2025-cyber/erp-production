import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";

const Login = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const navigate = useNavigate();

  const handleLogin = async () => {
    try {
      const response = await axios.post(
        "http://localhost:5000/api/auth/login",
        {
          email,
          password,
        },
      );
      localStorage.setItem("token", response.data.token);
      localStorage.setItem("user", JSON.stringify(response.data.user));

      const role = response.data.user.role;

      if (role === "superAdmin") {
        navigate("/super-admin/dashboard");
      } else if (role === "admin") {
        navigate("/admin/dashboard");
      } else if (role === "teacher") {
        navigate("/teacher/dashboard");
      } else if (role === "student") {
        navigate("/student/dashboard");
      } else if (role === "parent") {
        navigate("/parent/dashboard");
      }
    } catch (error) {
      console.log(error.response);

      alert(error.response?.data?.message || "Something went wrong");
    }
  };

  return (
    <div className="min-h-screen flex justify-center items-center">
      <div className="bg-white p-6 flex flex-col shadow-lg rounded-xl w-96">
        <h1 className="text-3xl mb-2">School ERP</h1>

        <p className="text-gray-500 mb-4">Welcome Back</p>

        <input
          type="email"
          placeholder="Enter Email"
          className="w-full border p-3 rounded mb-3 focus:outline-none
          focus:ring-2 focus:ring-indigo-500"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />

        <input
          type="password"
          placeholder="Enter Password"
          className="w-full border p-3 rounded mb-3 focus:outline-none
          focus:ring-2 focus:ring-indigo-500"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        <button
          className="bg-indigo-600 hover:bg-indigo-700 text-white p-3 rounded w-full transition duration-300"
          onClick={handleLogin}
        >
          Login
        </button>
      </div>
    </div>
  );
};

export default Login;
