import { jwtDecode } from "jwt-decode";

const TOKEN_KEY = "token";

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

  logout() {
    localStorage.removeItem(TOKEN_KEY);
  },
};

export default AuthService;
