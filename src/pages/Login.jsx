import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useTranslation } from "react-i18next";
import Icon from "../components/Icon";
import { faArrowRight, faEye, faEyeSlash, faLock, faUser } from "../lib/icons";
import api from "../api/Api";
import AuthService from "../services/AuthService";
import ForgotPassword from "../components/ForgotPassword";
import kottabiVideo from "../assets/kottabi.mp4";

// The background video (0.8 MB) is only worth downloading where it is visible.
const WIDE = "(min-width: 1024px)";
const prefersVideo = () =>
  window.matchMedia(WIDE).matches && !window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export default function Login() {
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { register, handleSubmit, formState } = useForm();
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [showVideo, setShowVideo] = useState(prefersVideo);
  const [forgot, setForgot] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia(WIDE);
    const update = () => setShowVideo(prefersVideo());
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  if (AuthService.isAuthenticated()) return <Navigate to="/dashboard" replace />;

  const onSubmit = async (credentials) => {
    setError("");
    try {
      const { data } = await api.post("api/auth/login", credentials);
      AuthService.saveToken(data.token);
      AuthService.setMustChangePassword(data.mustChangePassword);
      toast.success(t("login.success"));
      navigate(data.mustChangePassword ? "/change-password" : "/dashboard", { replace: true });
    } catch (err) {
      const status = err.response?.status;
      if (status === 429) {
        // Account locked after too many failed attempts; Retry-After is in seconds.
        const minutes = Math.max(1, Math.ceil(Number(err.response.headers["retry-after"]) / 60) || 15);
        setError(t("login.tooManyAttempts", { minutes }));
        return;
      }
      setError(
        status === 401 || status === 403 || status === 400
          ? t("login.invalidCredentials")
          : t(err.response ? "common.serverError" : "common.networkError"),
      );
    }
  };

  const required = { required: t("common.required") };

  return (
    <div className="min-h-screen bg-(--bg) lg:grid lg:grid-cols-2">
      <div className="flex min-h-screen items-center justify-center p-4 lg:min-h-0 lg:py-10">
        <div className="panel w-full max-w-100 overflow-hidden">
          <div className="flex items-center gap-3 border-b border-(--accent)/40 bg-(--brand) px-8 py-6">
            <img src="/logo.svg" alt="" className="brand-mark" />
            <Link to="/" className="leading-tight">
              <span className="block text-[15px] font-semibold text-[#f3efe3]">{t("landing.titleApp")}</span>
              <span className="block text-[13px] text-[#c6d3cb]">{t("login.tagline")}</span>
            </Link>
          </div>

          {forgot ? (
            <ForgotPassword onBack={() => setForgot(false)} />
          ) : (
            <form onSubmit={handleSubmit(onSubmit)} className="space-y-4 px-8 py-8" noValidate>
              <div>
                <h1 className="font-display text-[22px] leading-tight text-(--text)">{t("login.title")}</h1>
                <p className="mt-1 text-[13px] text-(--text-muted)">{t("login.subtitle")}</p>
              </div>

              {error && (
                <p role="alert" className="alert-error">
                  {error}
                </p>
              )}

              <label className="block">
                <span className="label-trad">{t("login.username")}</span>
                <span className="relative block">
                  <Icon icon={faUser} className="input-icon" />
                  <input
                    autoComplete="username"
                    autoFocus
                    className="input-trad ps-10"
                    {...register("username", required)}
                  />
                </span>
              </label>

              <label className="block">
                <span className="label-trad">{t("login.password")}</span>
                <span className="relative block">
                  <Icon icon={faLock} className="input-icon" />
                  <input
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    className="input-trad ps-10 pe-10"
                    {...register("password", required)}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    className="absolute inset-y-0 end-3 my-auto text-(--text-muted) hover:text-(--text)"
                    aria-label={t(showPassword ? "login.hidePassword" : "login.showPassword")}
                  >
                    <Icon icon={showPassword ? faEyeSlash : faEye} className="h-4 w-4" />
                  </button>
                </span>
              </label>

              <div className="text-end">
                <button
                  type="button"
                  onClick={() => setForgot(true)}
                  className="text-[13px] font-medium text-(--brand) hover:underline"
                >
                  {t("login.forgotPassword")}
                </button>
              </div>

              <button type="submit" disabled={formState.isSubmitting} className="btn w-full justify-center">
                {t("login.submit")}
                <Icon icon={faArrowRight} className="h-4 w-4 rtl:-scale-x-100" />
              </button>
            </form>
          )}
        </div>
      </div>

      <div className="relative hidden overflow-hidden bg-(--brand) lg:block">
        {showVideo && (
          <video
            src={kottabiVideo}
            autoPlay
            muted
            loop
            playsInline
            preload="none"
            className="absolute inset-0 h-full w-full object-cover"
          />
        )}
        <div className="absolute inset-0 bg-linear-to-t from-[#0f3d2e]/95 via-[#0f3d2e]/40 to-[#0f3d2e]/5" />
        <div className="relative flex h-full flex-col justify-end p-8 xl:p-12">
          <span className="mb-4 h-px w-12 bg-(--accent)" />
          <p className="font-display max-w-md text-[22px] leading-snug text-[#f3efe3] xl:text-[26px]">
            {t("login.quote")}
          </p>
          <p className="mt-3 text-[13px] tracking-[0.14em] text-[#c6d3cb] uppercase">{t("login.quoteSource")}</p>
        </div>
      </div>
    </div>
  );
}
