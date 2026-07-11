import { Navigate } from "react-router-dom";

const ProtectedRoute = ({ children, role }) => {
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user"));

  if (user.role !== role) {
    if (user.role === "admin") {
      return <Navigate to="/admin/dashboard" />;
    }

    if (user.role === "superAdmin") {
      return <Navigate to="/super-admin/dashboard" />;
    }
  }
  return children;
};

export default ProtectedRoute;
