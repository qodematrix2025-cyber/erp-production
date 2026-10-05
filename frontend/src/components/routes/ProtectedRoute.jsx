import { Navigate } from "react-router-dom";

const getAuth = () => {
  const token = sessionStorage.getItem("token");
  const storedUser = sessionStorage.getItem("user");

  if (!token || !storedUser || storedUser === "undefined") {
    return { token: null, user: null };
  }

  try {
    return { token, user: JSON.parse(storedUser) };
  } catch {
    sessionStorage.removeItem("user");
    return { token: null, user: null };
  }
};

const ProtectedRoute = ({ children, role }) => {
  const { token, user } = getAuth();

  // User is not logged in
  if (!token || !user) {
    return <Navigate to="/" replace />;
  }

  // Check role only if role prop exists
  const allowedRoles = Array.isArray(role) ? role : [role];
  const roleAllowed =
    !role ||
    allowedRoles.includes(user.role) ||
    (allowedRoles.includes("supervisor") && user.isSupervisor === true);

  if (!roleAllowed) {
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
