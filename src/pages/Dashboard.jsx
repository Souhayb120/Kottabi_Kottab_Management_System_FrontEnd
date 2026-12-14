import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import api from "../api/Api";
import AuthService from "../services/AuthService";
import { fullName, STATUTS, statutLabelKey } from "../lib/format";
import { StatutBadge } from "../components/Statut";
import { Muted, PageHeader } from "../components/ui";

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

// One request for every counter: { eleves, enseignants, concours, progressions, participations, presences: { PRESENT, ... } }
const loadStats = () => get("api/stats", null);

// null means the request failed: the page then says so instead of showing zeros.
const loadRecent = () =>
  Promise.all([
    // Every presence of today (one per student), to count them. 1000 is the backend's maximum.
    get("api/presence/Recent6Presence?size=1000", null, content),
    get("api/progressions/recentProgressions?size=6", null, content),
  ]);

const NAMES_SHOWN = 6;

const longDate = (date, lang, options) =>
  date.toLocaleDateString(lang === "ar" ? "ar-EG" : "fr-FR", { weekday: "long", day: "numeric", month: "long", ...options });

const countByStatut = (presences) =>
  Object.fromEntries(STATUTS.map((s) => [s, presences.filter((p) => p.statut === s).length]));

/** One proportional bar and its legend. `rows`: [{ id, label, value, names? }] */
function StatusBar({ rows, compact = false }) {
  return (
    <div className={`status ${compact ? "status--compact" : ""}`}>
      <div className="status-bar" aria-hidden="true">
        {rows
          .filter((r) => r.value > 0)
          .map((r) => (
            <span key={r.id} className={`tone-${r.id}`} style={{ flexGrow: r.value }} />
          ))}
      </div>
      <dl className="status-legend">
        {rows.map(({ id, label, value, names = [] }) => (
          <div key={id} className={`tone-${id}`}>
            <dt>{label}</dt>
            <dd className="status-count">{value}</dd>
            {names.slice(0, NAMES_SHOWN).map((name, i) => (
              <dd key={i} className="status-name">
                <bdi>{name}</bdi>
              </dd>
            ))}
            {names.length > NAMES_SHOWN && (
              <dd className="status-name">
                <bdi>+{names.length - NAMES_SHOWN}</bdi>
              </dd>
            )}
          </div>
        ))}
      </dl>
    </div>
  );
}

/** A surah and its verses, set as in a mushaf. */
function Recitation({ progression: p }) {
  return (
    <span className="recitation">
      <bdi>{p.sourat}</bdi> <span className="verses">{p.versetDebut}–{p.versetFin}</span>
    </span>
  );
}

/** Today's attendance: how far the roll call is, and who is late or missing. */
function RollCall({ presences, total, loading, children }) {
  const { t, i18n } = useTranslation();
  const done = presences?.length ?? 0;
  // The total is cached for a minute by the backend, so it can be briefly behind `done`.
  const missing = Math.max(0, (total ?? 0) - done);

  let title = t("dashboard.todayPresence");
  if (presences && total != null) {
    if (done === 0) title = t("dashboard.rollEmpty");
    else if (missing === 0) title = t("dashboard.rollDone");
    else title = t("dashboard.rollTitle", { done, total });
  }

  const counts = countByStatut(presences ?? []);
  const rows = STATUTS.map((s) => ({
    id: s,
    label: t(statutLabelKey(s)),
    value: counts[s],
    names: s === "PRESENT" ? [] : presences?.filter((p) => p.statut === s).map((p) => fullName(p.eleve)),
  }));
  if (total != null) rows.push({ id: "NONE", label: t("dashboard.notRecorded"), value: missing });

  return (
    <>
      {/* From md up, the top bar already shows the date. */}
      <PageHeader title={title} sub={<span className="md:hidden">{longDate(new Date(), i18n.language)}</span>}>
        {children}
      </PageHeader>
      <section className="panel sheet" aria-label={t("dashboard.todayPresence")} aria-busy={loading}>
        {loading ? (
          <div className="skeleton h-36 w-full" />
        ) : presences ? (
          <StatusBar rows={rows} />
        ) : (
          <p className="alert-error m-0">{t("dashboard.rollError")}</p>
        )}
      </section>
    </>
  );
}

function RecentProgressions({ rows, loading }) {
  const { t } = useTranslation();
  return (
    <section>
      <header className="dash-head">
        <h2 className="dash-title">{t("dashboard.recentProgressions")}</h2>
        <Link to="/progress" className="dash-link">
          {t("dashboard.viewAll")}
        </Link>
      </header>
      {loading ? (
        <div className="skeleton h-48 w-full" />
      ) : !rows ? (
        <p className="alert-error m-0">{t("common.loadError")}</p>
      ) : rows.length === 0 ? (
        <Muted>{t("dashboard.noProgressions")}</Muted>
      ) : (
        <ul className="ruled">
          {rows.map((p) => (
            <li key={p.id}>
              <Recitation progression={p} />
              <span className="ruled-end">
                <bdi className="ruled-strong">{fullName(p.eleve)}</bdi>
                <bdi>{fullName(p.enseignant)}</bdi>
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

/** All-time totals: `links` is [[label, value, to]]. */
function Totals({ stats, links, loading }) {
  const { t } = useTranslation();
  if (loading) return <div className="skeleton h-48 w-full" />;
  if (!stats) return <p className="alert-error m-0 self-start">{t("dashboard.loadError")}</p>;
  return (
    <div className="grid content-start gap-9">
      <section>
        <header className="dash-head">
          <h2 className="dash-title">{t("dashboard.school")}</h2>
        </header>
        <ul className="ruled">
          {links.map(([label, value, to]) => (
            <li key={to}>
              <Link to={to} className="dash-link">
                {label}
              </Link>
              <span className="ruled-count">{value}</span>
            </li>
          ))}
        </ul>
      </section>
      <section>
        <header className="dash-head">
          <h2 className="dash-title">{t("dashboard.presenceOverview")}</h2>
        </header>
        <StatusBar
          compact
          rows={STATUTS.map((s) => ({ id: s, label: t(statutLabelKey(s)), value: stats.presences?.[s] ?? 0 }))}
        />
      </section>
    </div>
  );
}

function StaffDashboard({ username, isAdmin }) {
  const { t } = useTranslation();
  const { data, loading } = useLoad(() => Promise.all([loadStats(), loadRecent()]), username);
  const [stats, [today, recent] = []] = data ?? [];

  const links = [
    ["progressions", stats?.progressions, "/progress"],
    ["participations", stats?.participations, "/participation"],
  ];
  // These pages are for admins only.
  if (isAdmin) {
    links.unshift(["eleves", stats?.eleves, "/eleve"], ["enseignants", stats?.enseignants, "/enseignant"]);
    links.push(["concours", stats?.concours, "/competitions"]);
  }

  return (
    <div className="dash">
      <RollCall presences={today} total={stats?.eleves} loading={loading}>
        {isAdmin ? (
          <Link to="/presence" className="btn">
            {t("dashboard.takeRoll")}
          </Link>
        ) : (
          <Link to={`/enseignant/details/${username}`} className="btn-secondary">
            {t("enseignantDashboard.viewProfile")}
          </Link>
        )}
      </RollCall>

      <div className="dash-columns">
        <RecentProgressions rows={recent} loading={loading} />
        <Totals stats={stats} loading={loading} links={links.map(([key, ...rest]) => [t(`dashboard.${key}`), ...rest])} />
      </div>
    </div>
  );
}

function EleveDashboard({ username }) {
  const { t, i18n } = useTranslation();
  const { data: me, loading } = useLoad(() => get("api/eleve/me", null), username);

  if (!loading && !me) return <p className="alert-error m-0">{t("common.loadError")}</p>;

  const presences = me?.presences ?? []; // the API returns the newest first
  const participations = me?.participations ?? [];
  const latest = me?.progressions?.[0]; // the API returns the newest first
  const counts = countByStatut(presences);

  return (
    <div className="dash">
      <PageHeader title={t("eleveDashboard.title")} sub={fullName(me)}>
        <Link to={`/eleve/details/${username}`} className="btn-secondary">
          {t("eleveDashboard.viewProfile")}
        </Link>
      </PageHeader>

      <section className="panel sheet" aria-busy={loading}>
        {loading ? (
          <div className="skeleton h-36 w-full" />
        ) : (
          <>
            <h2 className="dash-title">{t("eleveDashboard.statProgression")}</h2>
            <p className="sheet-recitation">
              {latest ? <Recitation progression={latest} /> : t("dashboard.noProgressions")}
            </p>
          </>
        )}
      </section>

      <div className="dash-columns">
        <section>
          <header className="dash-head">
            <h2 className="dash-title">{t("eleveDashboard.presenceTitle")}</h2>
          </header>
          {loading ? (
            <div className="skeleton h-48 w-full" />
          ) : presences.length === 0 ? (
            <Muted>{t("presence.noPresence")}</Muted>
          ) : (
            <>
              <StatusBar compact rows={STATUTS.map((s) => ({ id: s, label: t(statutLabelKey(s)), value: counts[s] }))} />
              <ul className="ruled mt-5">
                {presences.slice(0, 6).map((p) => (
                  <li key={p.date}>
                    <span>{longDate(new Date(`${p.date}T00:00`), i18n.language)}</span>
                    <StatutBadge statut={p.statut} />
                  </li>
                ))}
              </ul>
            </>
          )}
        </section>

        <section>
          <header className="dash-head">
            <h2 className="dash-title">{t("eleveDashboard.participationTitle")}</h2>
          </header>
          {loading ? (
            <div className="skeleton h-48 w-full" />
          ) : participations.length === 0 ? (
            <Muted>{t("dashboard.noParticipations")}</Muted>
          ) : (
            <ul className="ruled">
              {participations.slice(0, 6).map((p, i) => (
                <li key={i}>
                  <bdi className="ruled-strong">{p.concourTitle || p.concour?.nom || "—"}</bdi>
                  <span className="ruled-end">
                    <span>
                      {t("eleveDetails.note")} <bdi className="ruled-strong">{p.note ?? "—"}/20</bdi>
                    </span>
                    <span>
                      {t("eleveDetails.classement")} <bdi className="ruled-strong">{p.classement ?? "—"}</bdi>
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const role = AuthService.getRole();
  const username = AuthService.getUsername();
  if (role === "ELEVE") return <EleveDashboard username={username} />;
  return <StaffDashboard username={username} isAdmin={role === "ADMIN"} />;
}
