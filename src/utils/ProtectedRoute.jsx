import { useContext } from "react";
import { Navigate, Outlet } from "react-router-dom";
import { UserContext } from "../context/UserProvider";

function ProtectedRoute() {
  const { auth } = useContext(UserContext);

  return auth ? <Outlet /> : <Navigate to="/login" replace />;
}

export default ProtectedRoute;