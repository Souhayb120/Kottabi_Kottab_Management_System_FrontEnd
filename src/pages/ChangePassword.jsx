import { useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useTranslation } from "react-i18next";
import Icon from "../components/Icon";
import { faEye, faEyeSlash, faTriangleExclamation } from "../lib/icons";
import api from "../api/Api";
import AuthService from "../services/AuthService";
import { Field, PageHeader } from "../components/ui";

const MIN_LENGTH = 8; // backend: ChangePasswordRequest @Size(min = 8)

export default function ChangePassword() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const forced = AuthService.mustChangePassword();
  const [show, setShow] = useState(false);
  const { register, handleSubmit, getValues, setError, formState } = useForm();
  const { errors, isSubmitting } = formState;
  const type = show ? "text" : "password";

  const required = { required: t("common.required") };
  const newPasswordRules = {
    ...required,
    minLength: { value: MIN_LENGTH, message: t("changePassword.minLength", { min: MIN_LENGTH }) },
    validate: (v) => v !== getValues("oldPassword") || t("changePassword.mustDiffer"),
  };

  const save = async ({ oldPassword, newPassword }) => {
    try {
      await api.patch("api/auth/changePassword", { oldPassword, newPassword });
      AuthService.setMustChangePassword(false);
      toast.success(t("changePassword.success"));
      navigate("/dashboard", { replace: true });
    } catch (err) {
      // The form already checks length and "different from old", so a 400 means the old password is wrong.
      if (err.response?.status === 400) setError("oldPassword", { message: t("changePassword.wrongOld") });
      else if (err.response) toast.error(t("common.serverError"));
    }
  };

  return (
    <>
      <PageHeader title={t("changePassword.title")} />

      <section className="panel panel-body max-w-lg">
        {forced && (
          <p className="callout mb-5 flex items-start gap-2 px-4 py-3 text-[13px]" role="alert">
            <Icon icon={faTriangleExclamation} className="mt-0.5 h-3.5 w-3.5 shrink-0 text-(--brand)" />
            {t("changePassword.forced")}
          </p>
        )}

        <form onSubmit={handleSubmit(save)} className="flex flex-col gap-4">
          <Field label={t("changePassword.old")} error={errors.oldPassword}>
            <input type={type} autoComplete="current-password" className="input-trad" {...register("oldPassword", required)} />
          </Field>
          <Field label={t("changePassword.new")} error={errors.newPassword}>
            <input type={type} autoComplete="new-password" className="input-trad" {...register("newPassword", newPasswordRules)} />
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

          <div className="flex flex-wrap items-center justify-between gap-3">
            <button type="button" onClick={() => setShow((v) => !v)} className="btn-secondary">
              <Icon icon={show ? faEyeSlash : faEye} className="h-3.5 w-3.5" />
              {t(show ? "login.hidePassword" : "login.showPassword")}
            </button>
            <button type="submit" disabled={isSubmitting} className="btn">
              {t("changePassword.submit")}
            </button>
          </div>
        </form>
      </section>
    </>
  );
}
