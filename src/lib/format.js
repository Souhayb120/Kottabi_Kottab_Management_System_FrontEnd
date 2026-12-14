import i18n from "../i18n";

export const STATUTS = ["PRESENT", "RETARD", "ABSENT", "EXCUSE"];

export const NIVEAUX = {
  HIFZ_15_HIZB: "concours.hifz15",
  HIFZ_30_HIZB: "concours.hifz30",
  HIFZ_60_HIZB: "concours.hifz60",
};

export const statutLabelKey = (statut) => `eleveDetails.${(statut || "PRESENT").toLowerCase()}`;

export const fullName = (person) =>
  person ? `${person.prenom ?? ""} ${person.nom ?? ""}`.trim() : "";

/** Today as YYYY-MM-DD in local time (for <input type="date">). */
export const today = () => {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
};

/** "2026-12-14" as "lundi 14 décembre", with the year instead of the weekday outside the current year. */
export const formatDate = (iso) => {
  if (!iso) return "—";
  const sameYear = iso.slice(0, 4) === today().slice(0, 4);
  return new Date(`${iso}T00:00`).toLocaleDateString(i18n.language === "ar" ? "ar-EG" : "fr-FR", {
    day: "numeric",
    month: "long",
    ...(sameYear ? { weekday: "long" } : { year: "numeric" }),
  });
};
