import { Navigate, Outlet, useLocation } from "react-router-dom";
import AuthService from "../services/AuthService";

/** Route guard. `roles` uses unprefixed names: "ADMIN", "ENSEIGNANT", "ELEVE". */
export default function Protected({ roles }) {
  const { pathname } = useLocation();
  if (!AuthService.isAuthenticated()) {
    AuthService.logout();
    return <Navigate to="/login" replace />;
  }
  // A generated password must be replaced before anything else (the backend enforces it too).
  if (AuthService.mustChangePassword() && pathname !== "/change-password") {
    return <Navigate to="/change-password" replace />;
  }
  if (roles && !roles.includes(AuthService.getRole())) {
    return <Navigate to="/dashboard" replace />;
  }
  return <Outlet />;
}
