import { useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useTranslation } from "react-i18next";
import Icon from "./Icon";
import { faArrowRight, faEye, faEyeSlash } from "../lib/icons";
import api from "../api/Api";
import AuthService from "../services/AuthService";
import { Field } from "./ui";

const MIN_LENGTH = 8; // backend: ResetPasswordRequest @Size(min = 8)
const linkClass = "text-[13px] font-medium text-(--brand) hover:underline";

/**
 * "Forgot password", inside the login card, in three steps:
 * the account (a code is emailed), the code (checked by the server), then the new password.
 */
export default function ForgotPassword({ onBack }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [identifier, setIdentifier] = useState(null); // set once the code is sent
  const [code, setCode] = useState(null); // set once the server accepted it
  const [show, setShow] = useState(false);
  const { register, handleSubmit, getValues, setError, formState } = useForm();
  const { errors, isSubmitting } = formState;
  const required = { required: t("common.required") };
  const type = show ? "text" : "password";

  const requestCode = async (value) => {
    try {
      await api.post("api/auth/forgotPassword", { identifier: value });
      if (identifier) toast.info(t("forgot.resent"));
      setIdentifier(value);
    } catch (err) {
      const status = err.response?.status;
      if (status === 404) setError("id", { message: t("forgot.noAccount") });
      else if (status === 400) setError("id", { message: t("forgot.noEmail") });
      else if (err.response) toast.error(t("common.serverError"));
    }
  };

  const checkCode = async ({ code: value }) => {
    try {
      await api.post("api/auth/verifyResetCode", { identifier, code: value });
      setCode(value);
    } catch (err) {
      if (err.response?.status === 400) setError("code", { message: t("forgot.invalidCode") });
      else if (err.response) toast.error(t("common.serverError"));
    }
  };

  const reset = async ({ newPassword }) => {
    try {
      const { data } = await api.post("api/auth/resetPassword", { identifier, code, newPassword });
      AuthService.saveToken(data.token);
      AuthService.setMustChangePassword(false);
      toast.success(t("forgot.success"));
      navigate("/dashboard", { replace: true });
    } catch (err) {
      // The code expired since it was checked: back to the code step.
      if (err.response?.status === 400) {
        toast.error(t("forgot.expired"));
        setCode(null);
      } else if (err.response) toast.error(t("common.serverError"));
    }
  };

  const header = (hint) => (
    <div>
      <h1 className="font-display text-[22px] leading-tight text-(--text)">{t("forgot.title")}</h1>
      <p className="mt-1 text-[13px] text-(--text-muted)">{hint}</p>
    </div>
  );

  const back = (
    <button type="button" onClick={onBack} className={linkClass}>
      {t("forgot.back")}
    </button>
  );

  // Each step has its own key, so the browser does not carry typed text from one step's input to the next.
  if (!identifier) {
    return (
      <form key="account" onSubmit={handleSubmit(({ id }) => requestCode(id.trim()))} className="space-y-4 px-8 py-8" noValidate>
        {header(t("forgot.askHint"))}
        <Field label={t("forgot.identifier")} error={errors.id}>
          <input autoComplete="username" autoFocus className="input-trad" {...register("id", required)} />
        </Field>
        <button type="submit" disabled={isSubmitting} className="btn w-full justify-center">
          {t("forgot.send")}
          <Icon icon={faArrowRight} className="h-4 w-4 rtl:-scale-x-100" />
        </button>
        <div className="text-center">{back}</div>
      </form>
    );
  }

  if (!code) {
    return (
      <form key="code" onSubmit={handleSubmit(checkCode)} className="space-y-4 px-8 py-8" noValidate>
        {header(t("forgot.codeHint"))}
        <Field label={t("forgot.code")} error={errors.code}>
          <input
            inputMode="numeric"
            autoComplete="one-time-code"
            maxLength={6}
            autoFocus
            dir="ltr"
            className="input-trad text-center text-[20px] tracking-[0.4em]"
            {...register("code", { ...required, pattern: { value: /^\d{6}$/, message: t("forgot.codeFormat") } })}
          />
        </Field>
        <button type="submit" disabled={isSubmitting} className="btn w-full justify-center">
          {t("forgot.verify")}
          <Icon icon={faArrowRight} className="h-4 w-4 rtl:-scale-x-100" />
        </button>
        <div className="flex flex-wrap justify-between gap-2">
          <button type="button" onClick={() => requestCode(identifier)} className={linkClass}>
            {t("forgot.resend")}
          </button>
          {back}
        </div>
      </form>
    );
  }

  return (
    <form key="password" onSubmit={handleSubmit(reset)} className="space-y-4 px-8 py-8" noValidate>
      {header(t("forgot.passwordHint"))}
      <Field label={t("changePassword.new")} error={errors.newPassword}>
        <input
          type={type}
          autoComplete="new-password"
          autoFocus
          className="input-trad"
          {...register("newPassword", {
            ...required,
            minLength: { value: MIN_LENGTH, message: t("changePassword.minLength", { min: MIN_LENGTH }) },
          })}
        />
      </Field>
      <Field label={t("changePassword.confirm")} error={errors.confirm}>
        <input
          type={type}
          autoComplete="new-password"
          className="input-trad"
          {...register("confirm", {
            ...required,
            validate: (v) => v === getValues("newPassword") || t("changePassword.mismatch"),
          })}
        />
      </Field>
      <button type="button" onClick={() => setShow((v) => !v)} className="btn-secondary">
        <Icon icon={show ? faEyeSlash : faEye} className="h-3.5 w-3.5" />
        {t(show ? "login.hidePassword" : "login.showPassword")}
      </button>
      <button type="submit" disabled={isSubmitting} className="btn w-full justify-center">
        {t("forgot.submit")}
      </button>
      <div className="text-center">{back}</div>
    </form>
  );
}
