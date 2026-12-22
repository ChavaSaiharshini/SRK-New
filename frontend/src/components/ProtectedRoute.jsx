import { Navigate } from "react-router-dom";

function getUserRole() {
  const storedUser = localStorage.getItem("srkUser");

  if (!storedUser) {
    return null;
  }

  try {
    const parsedUser = JSON.parse(storedUser);
    return parsedUser?.role ?? null;
  } catch {
    return null;
  }
}

function ProtectedRoute({
  children,
  allowedRoles,
  loginPath = "/management/login",
}) {
  const token = localStorage.getItem("srkToken");
  const role = getUserRole();

  if (!token || !role) {
    return <Navigate to={loginPath} replace />;
  }

  if (!allowedRoles.includes(role)) {
    return <Navigate to={loginPath} replace />;
  }

  return children;
}

export default ProtectedRoute;