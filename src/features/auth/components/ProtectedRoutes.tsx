import { Navigate, Outlet } from "react-router";

const ProtectedRoute = () => {
  const isAuthenticated = false; // Replace with actual auth state

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <Outlet />;
};

export default ProtectedRoute;
