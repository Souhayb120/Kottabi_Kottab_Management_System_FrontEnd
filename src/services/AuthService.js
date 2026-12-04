import { jwtDecode } from "jwt-decode";

const TOKEN_KEY = "token";
// Set at login for accounts created with a generated password; the backend refuses everything else until it is changed.
const MUST_CHANGE_KEY = "mustChangePassword";

const readClaims = () => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (!token) return null;
  try {
    return jwtDecode(token);
  } catch {
    return null;
  }
};

const AuthService = {
  saveToken(token) {
    localStorage.setItem(TOKEN_KEY, token);
  },

  getToken() {
    return localStorage.getItem(TOKEN_KEY);
  },

  /** True when a token exists and has not expired. */
  isAuthenticated() {
    const claims = readClaims();
    return Boolean(claims && (!claims.exp || claims.exp * 1000 > Date.now()));
  },

  getUsername() {
    return readClaims()?.sub || "";
  },

  /** Role as sent by the backend, e.g. "ROLE_ADMIN". */
  getRawRole() {
    return readClaims()?.role || "";
  },

  /** Role without prefix: "ADMIN" | "ENSEIGNANT" | "ELEVE". */
  getRole() {
    return this.getRawRole().replace("ROLE_", "");
  },

  mustChangePassword() {
    return localStorage.getItem(MUST_CHANGE_KEY) === "true";
  },

  setMustChangePassword(value) {
    if (value) localStorage.setItem(MUST_CHANGE_KEY, "true");
    else localStorage.removeItem(MUST_CHANGE_KEY);
  },

  logout() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(MUST_CHANGE_KEY);
  },
};

export default AuthService;
