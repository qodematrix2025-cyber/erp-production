import { Navigate } from "react-router-dom";

const ProtectedRoute = ({ children, role }) => {
  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "null");

  // User is not logged in
  if (!token || !user) {
    return <Navigate to="/" replace />;
  }

  // Check role only if role prop exists
  if (role && user.role !== role) {
    switch (user.role) {
      case "superAdmin":
        return <Navigate to="/super-admin/dashboard" replace />;

      case "admin":
        return <Navigate to="/admin/dashboard" replace />;

      case "teacher":
        return <Navigate to="/teacher/dashboard" replace />;

      case "student":
        return <Navigate to="/student/dashboard" replace />;

      case "parent":
        return <Navigate to="/parent/dashboard" replace />;

      default:
        return <Navigate to="/" replace />;
    }
  }

  return children;
};

export default ProtectedRoute;
