import { useTranslation } from "react-i18next";
import { STATUTS, statutLabelKey } from "../lib/format";

const BADGE = {
  PRESENT: "badge-ok",
  RETARD: "badge-warn",
  ABSENT: "badge-danger",
  EXCUSE: "badge-muted",
};

export function StatutBadge({ statut, count }) {
  const { t } = useTranslation();
  return (
    <span className={`badge ${BADGE[statut] || "badge-muted"}`}>
      <span className="dot" />
      {t(statutLabelKey(statut))}
      {count != null && ` : ${count}`}
    </span>
  );
}

export function StatutOptions() {
  const { t } = useTranslation();
  return STATUTS.map((s) => (
    <option key={s} value={s}>
      {t(statutLabelKey(s))}
    </option>
  ));
}
