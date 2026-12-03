import { useState } from "react";
import { useTranslation } from "react-i18next";
import Modal from "./Modal";

/** Delete confirmation. `onConfirm` may be async; the button is disabled while it runs. */
export default function ConfirmDelete({ open, onClose, onConfirm, title, message }) {
  const { t } = useTranslation();
  const [busy, setBusy] = useState(false);

  const confirm = async () => {
    setBusy(true);
    try {
      await onConfirm();
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title={title}>
      <p className="text-[13px] leading-relaxed text-(--text-2)">{message}</p>
      <p className="mt-1 text-[12px] text-(--text-muted)">{t("common.deleteHint")}</p>
      <div className="mt-6 flex justify-end gap-2">
        <button type="button" onClick={onClose} className="btn-secondary">
          {t("common.cancel")}
        </button>
        <button type="button" onClick={confirm} disabled={busy} className="btn-danger">
          {t("common.delete")}
        </button>
      </div>
    </Modal>
  );
}
