import { Navigate, Outlet } from "react-router-dom";
import AuthService from "../services/AuthService";

/** Route guard. `roles` uses unprefixed names: "ADMIN", "ENSEIGNANT", "ELEVE". */
export default function Protected({ roles }) {
  if (!AuthService.isAuthenticated()) {
    AuthService.logout();
    return <Navigate to="/login" replace />;
  }
  if (roles && !roles.includes(AuthService.getRole())) {
    return <Navigate to="/dashboard" replace />;
  }
  return <Outlet />;
}
