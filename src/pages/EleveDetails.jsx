import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Icon from "../components/Icon";
import { faArrowLeft } from "../lib/icons";
import api from "../api/Api";
import AuthService from "../services/AuthService";
import { fullName } from "../lib/format";
import { StatutBadge } from "../components/Statut";
import { DetailList, Muted, PageHeader, Panel } from "../components/ui";

const content = (r) => r.data?.content ?? [];

// An élève reads their own profile through /me; staff read any élève by username.
async function loadProfile(username, isEleve) {
  if (isEleve) {
    const { data } = await api.get("api/eleve/me");
    return {
      eleve: { ...data, username },
      progressions: data.progressions ?? [],
      presences: data.presences ?? [],
      participations: data.participations ?? [],
    };
  }

  const u = encodeURIComponent(username);
  const [eleve, progressions, presences, participations] = await Promise.all([
    api.get(`api/eleve/username/${u}`).then((r) => r.data).catch(() => null),
    api.get(`api/progressions/eleve/${u}?size=100`).then(content).catch(() => []),
    api.get(`api/presence/eleve/${u}?size=100`).then(content).catch(() => []),
    api.get(`api/participation/eleve/${u}?size=100`).then(content).catch(() => []),
  ]);
  return { eleve, progressions, presences, participations };
}

export default function EleveDetails() {
  const { username } = useParams();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const isEleve = AuthService.getRole() === "ELEVE";
  const [state, setState] = useState({ loading: true });

  useEffect(() => {
    let active = true;
    loadProfile(username, isEleve)
      .then((data) => active && setState({ loading: false, ...data }))
      .catch(() => active && setState({ loading: false, eleve: null }));
    return () => {
      active = false;
    };
  }, [username, isEleve]);

  const { loading, eleve, progressions = [], presences = [], participations = [] } = state;
  const latest = progressions[0]; // the API returns the newest first

  return (
    <>
      <PageHeader title={t("eleveDetails.title")} sub={eleve ? fullName(eleve) : undefined}>
        <button onClick={() => navigate(isEleve ? "/dashboard" : "/eleve")} className="btn-secondary">
          <Icon icon={faArrowLeft} className="h-3.5 w-3.5 rtl:-scale-x-100" />
          {t("eleveDetails.back")}
        </button>
      </PageHeader>

      {loading ? (
        <div className="space-y-4">
          <div className="skeleton h-40 w-full" />
          <div className="skeleton h-24 w-full" />
        </div>
      ) : !eleve ? (
        <Muted>{t("eleves.notFound")}</Muted>
      ) : (
        <div className="grid gap-4 xl:grid-cols-2">
          <Panel title={t("eleveDetails.identity")}>
            <DetailList
              rows={[
                [t("eleveDetails.id"), eleve.id],
                [t("eleveDetails.username"), eleve.username],
                [t("eleveDetails.nom"), eleve.nom],
                [t("eleveDetails.prenom"), eleve.prenom],
                [t("eleveDetails.email"), eleve.email],
                [t("eleveDetails.tel"), eleve.tel],
                [t("eleveDetails.dateNaissance"), eleve.dateNaissance],
              ]}
            />
          </Panel>

          <Panel title={t("eleveDetails.progression")}>
            {latest ? (
              <DetailList
                rows={[
                  [t("eleveDetails.sourate"), <span key="sourat" className="badge badge-ink">{latest.sourat}</span>],
                  [t("eleveDetails.versets"), `${latest.versetDebut} – ${latest.versetFin}`],
                  [t("eleveDetails.enseignant"), latest.enseignant ? fullName(latest.enseignant) : null],
                ]}
              />
            ) : (
              <Muted>{t("eleveDetails.noProgression")}</Muted>
            )}
          </Panel>

          <Panel title={t("eleveDetails.presence")}>
            {presences.length > 0 ? (
              <div className="table-shell table-shell--bare max-h-80">
                <table className="tbl">
                  <thead>
                    <tr>
                      <th>{t("eleveDetails.date")}</th>
                      <th>{t("eleveDetails.statut")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {presences.map((p, i) => (
                      <tr key={p.id ?? `${p.date}-${i}`}>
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
              <Muted>{t("eleveDetails.noPresence")}</Muted>
            )}
          </Panel>

          <Panel title={t("eleveDetails.participation")}>
            {participations.length > 0 ? (
              <div className="table-shell table-shell--bare">
                <table className="tbl">
                  <thead>
                    <tr>
                      <th>{t("eleveDetails.concour")}</th>
                      <th>{t("eleveDetails.note")}</th>
                      <th>{t("eleveDetails.classement")}</th>
                      <th>{t("eleveDetails.commentaire")}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {participations.map((p, i) => (
                      <tr key={p.id ?? i}>
                        <td className="cell-strong">{p.concour?.nom || p.concourTitle || "—"}</td>
                        <td data-label={t("eleveDetails.note")}>
                          <span className="badge badge-ink">{p.note ?? "—"}</span>
                        </td>
                        <td data-label={t("eleveDetails.classement")} className="num">{p.classement}</td>
                        <td data-label={t("eleveDetails.commentaire")} className="cell-muted">{p.commentaire || "—"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <Muted>{t("eleveDetails.noParticipation")}</Muted>
            )}
          </Panel>
        </div>
      )}
    </>
  );
}
