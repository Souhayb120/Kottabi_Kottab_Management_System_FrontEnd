import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Icon from "../components/Icon";
import { faArrowRight } from "../lib/icons";
import api from "../api/Api";
import AuthService from "../services/AuthService";
import { fullName, STATUTS } from "../lib/format";
import { StatutBadge } from "../components/Statut";
import { EmptyRow, Muted, PageHeader, Panel, SkeletonRows } from "../components/ui";

// A failed request becomes a fallback value so one broken widget does not blank the page.
const get = (url, fallback, pick = (d) => d) =>
  api.get(url).then((r) => pick(r.data)).catch(() => fallback);
const content = (d) => d?.content ?? [];

/** Runs `load` on mount and whenever `key` changes. */
function useLoad(load, key) {
  const [state, setState] = useState({ data: null, loading: true });
  const loadRef = useRef(load);
  loadRef.current = load;
  useEffect(() => {
    let active = true;
    loadRef.current().then((data) => active && setState({ data, loading: false }));
    return () => {
      active = false;
    };
  }, [key]);
  return state;
}

const loadPresenceCounts = async () => {
  const values = await Promise.all(STATUTS.map((s) => get(`api/presence/countPresence/${s}`, 0)));
  return Object.fromEntries(STATUTS.map((s, i) => [s, values[i]]));
};

const loadRecent = () =>
  Promise.all([
    get("api/presence/Recent6Presence?size=6", [], content),
    get("api/progressions/recentProgressions?size=5", [], content),
  ]);

function StatLedger({ items, loading }) {
  return (
    <div className="stat-ledger">
      {items.map(([id, label, value]) => (
        <div key={id} className="stat-item">
          <div className="stat-value">{loading ? "–" : value}</div>
          <div className="stat-label">{label}</div>
        </div>
      ))}
    </div>
  );
}

function TodayPresence({ rows, loading }) {
  const { t } = useTranslation();
  return (
    <Panel title={t("dashboard.todayPresence")}>
      <div className="table-shell table-shell--bare">
        <table className="tbl">
          <thead>
            <tr>
              <th>{t("presence.eleve")}</th>
              <th>{t("presence.statut")}</th>
              <th>{t("presence.date")}</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <SkeletonRows cols={3} rows={3} />
            ) : rows.length === 0 ? (
              <EmptyRow cols={3}>{t("dashboard.noTodayPresence")}</EmptyRow>
            ) : (
              rows.map((p) => (
                <tr key={p.id}>
                  <td className="cell-strong">{fullName(p.eleve)}</td>
                  <td>
                    <StatutBadge statut={p.statut} />
                  </td>
                  <td className="cell-muted">{p.date}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </Panel>
  );
}

function RecentProgressions({ rows, loading }) {
  const { t } = useTranslation();
  return (
    <Panel
      title={t("dashboard.recentProgressions")}
      action={
        <Link to="/progress" className="btn-xs btn-xs-green">
          {t("dashboard.viewAll")}
        </Link>
      }
    >
      <div className="table-shell table-shell--bare">
        <table className="tbl">
          <thead>
            <tr>
              <th>{t("progression.eleve")}</th>
              <th>{t("progression.sourate")}</th>
              <th>{t("progression.enseignant")}</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <SkeletonRows cols={3} rows={3} />
            ) : rows.length === 0 ? (
              <EmptyRow cols={3}>{t("dashboard.noProgressions")}</EmptyRow>
            ) : (
              rows.map((p) => (
                <tr key={p.id}>
                  <td className="cell-strong">{fullName(p.eleve)}</td>
                  <td>
                    <span className="badge badge-ink">
                      {p.sourat} ({p.versetDebut}–{p.versetFin})
                    </span>
                  </td>
                  <td className="cell-muted">{fullName(p.enseignant)}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </Panel>
  );
}

function AdminDashboard({ username }) {
  const { t, i18n } = useTranslation();
  const { data, loading } = useLoad(
    () =>
      Promise.all([
        get("api/eleve/countEleves", 0),
        get("api/enseignant/countEnseignants", 0),
        get("api/progressions/count", 0),
        get("api/concour/countConcours", 0),
        get("api/participation?size=1", 0, (d) => d.totalElements),
        loadPresenceCounts(),
        loadRecent(),
      ]),
    "admin",
  );
  const [eleves, enseignants, progressions, concours, participations, counts = {}, [today, recent] = [[], []]] =
    data ?? [];
  const totalPresences = STATUTS.reduce((sum, s) => sum + (counts[s] ?? 0), 0);

  const date = new Date().toLocaleDateString(i18n.language === "ar" ? "ar-EG" : "fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

  return (
    <>
      <PageHeader title={t("dashboard.title")} sub={`${t("dashboard.welcome")}, ${username} — ${date}`} />

      <StatLedger
        loading={loading}
        items={[
          ["eleves", t("dashboard.eleves"), eleves],
          ["enseignants", t("dashboard.enseignants"), enseignants],
          ["presences", t("dashboard.presences"), totalPresences],
          ["progressions", t("dashboard.progressions"), progressions],
          ["concours", t("dashboard.concours"), concours],
          ["participations", t("dashboard.participations"), participations],
        ]}
      />

      <h2 className="panel-title mt-6 mb-2.5">{t("dashboard.presenceOverview")}</h2>
      <StatLedger loading={loading} items={STATUTS.map((s) => [s, <StatutBadge key={s} statut={s} />, counts[s] ?? 0])} />

      <div className="mt-5 grid gap-5 xl:grid-cols-2">
        <TodayPresence rows={today} loading={loading} />
        <RecentProgressions rows={recent} loading={loading} />
      </div>
    </>
  );
}

function EnseignantDashboard({ username }) {
  const { t } = useTranslation();
  const { data, loading } = useLoad(
    () =>
      Promise.all([
        get(`api/enseignant/username/${encodeURIComponent(username)}`, null),
        get("api/progressions/count", 0),
        loadPresenceCounts(),
        loadRecent(),
      ]),
    username,
  );
  const [me, progressions, counts = {}, [today, recent] = [[], []]] = data ?? [];

  return (
    <>
      <PageHeader title={t("enseignantDashboard.title")} sub={me ? `${fullName(me)} (${username})` : username}>
        <Link to={`/enseignant/details/${username}`} className="btn">
          <Icon icon={faArrowRight} className="h-3.5 w-3.5 rtl:-scale-x-100" />
          {t("enseignantDashboard.viewProfile")}
        </Link>
      </PageHeader>

      <StatLedger
        loading={loading}
        items={[
          ["progressions", t("enseignantDashboard.statProgressions"), progressions],
          ["present", t("enseignantDashboard.statPresent"), counts.PRESENT ?? 0],
          ["absent", t("enseignantDashboard.statAbsent"), counts.ABSENT ?? 0],
          ["today", t("enseignantDashboard.statToday"), today.length],
        ]}
      />

      <div className="mt-5 grid gap-5 xl:grid-cols-2">
        <TodayPresence rows={today} loading={loading} />
        <RecentProgressions rows={recent} loading={loading} />
      </div>
    </>
  );
}

function EleveDashboard({ username }) {
  const { t } = useTranslation();
  const { data: me, loading } = useLoad(() => get("api/eleve/me", null), username);

  if (!loading && !me) return <Muted>{t("common.loadError")}</Muted>;

  const presences = me?.presences ?? [];
  const progressions = me?.progressions ?? [];
  const participations = me?.participations ?? [];
  const latest = progressions.at(-1);
  const recentPresences = [...presences].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6);
  const presentCount = presences.filter((p) => p.statut === "PRESENT").length;

  return (
    <>
      <PageHeader title={t("eleveDashboard.title")} sub={fullName(me)}>
        <Link to={`/eleve/details/${username}`} className="btn">
          <Icon icon={faArrowRight} className="h-3.5 w-3.5 rtl:-scale-x-100" />
          {t("eleveDashboard.viewProfile")}
        </Link>
      </PageHeader>

      <StatLedger
        loading={loading}
        items={[
          ["sourat", t("eleveDashboard.statProgression"), latest?.sourat || "—"],
          ["presences", t("eleveDashboard.statPresences"), presences.length],
          ["present", t("eleveDashboard.statPresent"), presentCount],
          ["participations", t("eleveDashboard.statParticipations"), participations.length],
        ]}
      />

      <div className="mt-5 grid gap-5 xl:grid-cols-2">
        <Panel title={t("eleveDashboard.progressionTitle")}>
          {latest ? (
            <dl className="m-0 max-w-md">
              <div className="dl">
                <dt>{t("eleveDetails.sourate")}</dt>
                <dd>
                  <span className="badge badge-ink">{latest.sourat}</span>
                </dd>
              </div>
              <div className="dl">
                <dt>{t("eleveDetails.versets")}</dt>
                <dd>
                  {latest.versetDebut} – {latest.versetFin}
                </dd>
              </div>
            </dl>
          ) : (
            <Muted>{loading ? "…" : t("eleveDetails.noProgression")}</Muted>
          )}
        </Panel>

        <Panel title={t("eleveDashboard.presenceTitle")}>
          {recentPresences.length > 0 ? (
            <div className="table-shell table-shell--bare">
              <table className="tbl">
                <tbody>
                  {recentPresences.map((p, i) => (
                    <tr key={`${p.date}-${i}`}>
                      <td className="cell-muted">{p.date}</td>
                      <td>
                        <StatutBadge statut={p.statut} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <Muted>{loading ? "…" : t("eleveDetails.noPresence")}</Muted>
          )}
        </Panel>

        <Panel title={t("eleveDashboard.participationTitle")}>
          {participations.length > 0 ? (
            <div className="table-shell table-shell--bare">
              <table className="tbl">
                <thead>
                  <tr>
                    <th>{t("eleveDetails.concour")}</th>
                    <th>{t("eleveDetails.note")}</th>
                    <th>{t("eleveDetails.classement")}</th>
                  </tr>
                </thead>
                <tbody>
                  {participations.slice(0, 6).map((p, i) => (
                    <tr key={i}>
                      <td className="cell-strong">{p.concourTitle || p.concour?.nom || "—"}</td>
                      <td>
                        <span className="badge badge-ink">{p.note ?? "—"}</span>
                      </td>
                      <td className="num">{p.classement ?? "—"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <Muted>{loading ? "…" : t("eleveDetails.noParticipation")}</Muted>
          )}
        </Panel>
      </div>
    </>
  );
}

export default function Dashboard() {
  const role = AuthService.getRole();
  const username = AuthService.getUsername();
  if (role === "ELEVE") return <EleveDashboard username={username} />;
  if (role === "ENSEIGNANT") return <EnseignantDashboard username={username} />;
  return <AdminDashboard username={username} />;
}
