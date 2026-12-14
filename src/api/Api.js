import axios from "axios";
import { toast } from "react-toastify";
import i18n from "../i18n";
import AuthService from "../services/AuthService";

const api = axios.create({
  baseURL: "/",
  headers: { "Content-Type": "application/json" },
});

api.interceptors.request.use((config) => {
  const token = AuthService.getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Only problems the user cannot fix from the current screen are reported here.
// Call sites show their own message for 400/404 (validation, not found, ...).
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const isLogin = error.config?.url?.includes("api/auth/login");

    if (status === 401 && !isLogin) {
      AuthService.logout();
      toast.error(i18n.t("common.sessionExpired"), { toastId: "session" });
      window.location.assign("/login");
    } else if (status === 403 && error.response.data?.code === "PASSWORD_CHANGE_REQUIRED") {
      AuthService.setMustChangePassword(true);
      if (window.location.pathname !== "/change-password") window.location.assign("/change-password");
    } else if (status === 403) {
      toast.error(i18n.t("common.forbidden"), { toastId: "forbidden" });
    } else if (!error.response && !axios.isCancel(error)) {
      // A request the app cancelled itself (page changed, list reloaded) is not a network problem.
      toast.error(i18n.t("common.networkError"), { toastId: "network" });
    }

    return Promise.reject(error);
  },
);

export default api;
