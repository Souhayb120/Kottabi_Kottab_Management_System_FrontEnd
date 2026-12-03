import { useEffect, useId, useRef } from "react";
import { useTranslation } from "react-i18next";
import Icon from "./Icon";
import { faXmark } from "../lib/icons";

/** Native <dialog>: focus trap, Escape and backdrop handled by the browser. */
export default function Modal({ open, onClose, title, children }) {
  const { t } = useTranslation();
  const ref = useRef(null);
  const titleId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  return (
    <dialog
      ref={ref}
      className="modal"
      aria-labelledby={titleId}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && onClose()}
    >
      <div className="modal-head">
        <h2 id={titleId}>{title}</h2>
        <button type="button" onClick={onClose} className="icon-btn" aria-label={t("common.close")}>
          <Icon icon={faXmark} className="h-4 w-4" />
        </button>
      </div>
      <div className="modal-body">{open && children}</div>
    </dialog>
  );
}
