import { useState } from "react";
import { toast } from "react-toastify";
import { useTranslation } from "react-i18next";
import api from "../api/Api";
import Modal from "./Modal";

/** Confirms, then emails a new generated password to `user` (élève or enseignant). Closed when `user` is null. */
export default function ResetPassword({ user, onClose }) {
  const { t } = useTranslation();
  const [busy, setBusy] = useState(false);

  const confirm = async () => {
    setBusy(true);
    try {
      await api.post(`api/user/${user.id}/resetPassword`);
      toast.success(t("resetPassword.success", { email: user.email }));
      onClose();
    } catch {
      toast.error(t("resetPassword.error"));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal open={Boolean(user)} onClose={onClose} title={t("resetPassword.title")}>
      <p className="text-[13px] leading-relaxed text-(--text-2)">
        {t("resetPassword.message", { username: user?.username ?? "", email: user?.email ?? "" })}
      </p>
      <div className="mt-6 flex justify-end gap-2">
        <button type="button" onClick={onClose} className="btn-secondary">
          {t("common.cancel")}
        </button>
        <button type="button" onClick={confirm} disabled={busy} className="btn">
          {t("common.confirm")}
        </button>
      </div>
    </Modal>
  );
}
