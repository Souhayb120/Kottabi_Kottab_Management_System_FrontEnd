import { useCallback, useEffect, useState } from "react";
import { toast } from "react-toastify";
import { useTranslation } from "react-i18next";
import api from "../api/Api";
import useOptions, { OPTIONS } from "../hooks/useOptions";
import { fullName, STATUTS, statutLabelKey, today } from "../lib/format";
import { StatutBadge } from "../components/Statut";
import { EmptyRow, ErrorRow, PageHeader, SkeletonRows } from "../components/ui";

const URL = "api/presence/appel";

// One screen for the day's roll call: every student starts as present, only new or changed lines are sent.
export default function Appel() {
  const { t } = useTranslation();
  const eleves = useOptions(OPTIONS.eleves);
  const [date, setDate] = useState(today);
  const [saved, setSaved] = useState(null); // { eleveId: statut } as stored for this date
  const [marks, setMarks] = useState({}); // the teacher's choices on this screen
  const [error, setError] = useState(false);
  const [saving, setSaving] = useState(false);

  const fromPresences = (presences) => Object.fromEntries(presences.map((p) => [p.eleve.id, p.statut]));

  const load = useCallback(async () => {
    setSaved(null);
    setError(false);
    try {
      const { data } = await api.get(URL, { params: { date } });
      setSaved(fromPresences(data));
      setMarks({});
    } catch {
      setError(true);
    }
  }, [date]);

  useEffect(() => {
    load();
  }, [load]);

  const statutOf = (id) => marks[id] ?? saved?.[id] ?? "PRESENT";
  const changed = eleves.filter((e) => saved && statutOf(e.id) !== saved[e.id]);
  const counts = Object.fromEntries(STATUTS.map((s) => [s, eleves.filter((e) => statutOf(e.id) === s).length]));

  const save = async () => {
    setSaving(true);
    try {
      const { data } = await api.put(URL, {
        date,
        presences: changed.map((e) => ({ eleveId: e.id, statut: statutOf(e.id) })),
      });
      setSaved(fromPresences(data));
      setMarks({});
      toast.success(t("appel.saved", { count: changed.length }));
    } catch (err) {
      // 404: a student was deleted since the list was loaded; nothing was saved
      toast.error(t(err.response?.status === 404 ? "appel.eleveGone" : "appel.saveError"));
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <PageHeader title={t("appel.title")} sub={t("appel.sub")}>
        <button onClick={save} disabled={!changed.length || saving} className="btn">
          {changed.length ? t("appel.save", { count: changed.length }) : t("appel.upToDate")}
        </button>
      </PageHeader>

      <div className="toolbar">
        <label className="flex items-center gap-2 text-[13px]">
          {t("appel.date")}
          <input
            type="date"
            value={date}
            max={today()}
            onChange={(e) => e.target.value && setDate(e.target.value)}
            className="input-trad w-44"
          />
        </label>
        <div className="flex flex-wrap gap-2">
          {STATUTS.map((s) => (
            <StatutBadge key={s} statut={s} count={counts[s]} />
          ))}
        </div>
      </div>

      <div className="table-shell table-shell--bare">
        <table className="tbl">
          <thead>
            <tr>
              <th>{t("appel.eleve")}</th>
              <th>{t("presence.statut")}</th>
            </tr>
          </thead>
          <tbody>
            {error ? (
              <ErrorRow cols={2} onRetry={load} />
            ) : !saved ? (
              <SkeletonRows cols={2} />
            ) : eleves.length === 0 ? (
              <EmptyRow cols={2}>{t("appel.noEleves")}</EmptyRow>
            ) : (
              eleves.map((e) => {
                const value = statutOf(e.id);
                const isNew = saved[e.id] == null;
                return (
                  <tr key={e.id} className={value !== saved[e.id] ? "roll-changed" : undefined}>
                    <td>
                      <span className="cell-strong">{fullName(e)}</span>
                      {isNew && <span className="ms-2 text-[12px] text-(--text-muted)">{t("appel.notSaved")}</span>}
                    </td>
                    <td>
                      <div className="roll-choices" role="radiogroup" aria-label={fullName(e)}>
                        {STATUTS.map((s) => (
                          <label key={s} className="roll-choice" data-statut={s}>
                            <input
                              type="radio"
                              name={`statut-${e.id}`}
                              value={s}
                              checked={value === s}
                              onChange={() => setMarks((m) => ({ ...m, [e.id]: s }))}
                            />
                            {t(statutLabelKey(s))}
                          </label>
                        ))}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
    </>
  );
}
