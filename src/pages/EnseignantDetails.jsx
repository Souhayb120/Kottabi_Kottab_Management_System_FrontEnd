import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Icon from "../components/Icon";
import { faArrowLeft } from "../lib/icons";
import api from "../api/Api";
import { DetailList, Muted, PageHeader, Panel } from "../components/ui";

export default function EnseignantDetails() {
  const { username } = useParams();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [state, setState] = useState({ loading: true, enseignant: null });

  useEffect(() => {
    let active = true;
    api
      .get(`api/enseignant/username/${encodeURIComponent(username)}`)
      .then((r) => active && setState({ loading: false, enseignant: r.data }))
      .catch(() => active && setState({ loading: false, enseignant: null }));
    return () => {
      active = false;
    };
  }, [username]);

  const { loading, enseignant: e } = state;

  return (
    <>
      <PageHeader title={t("enseignantDetails.title")}>
        <button onClick={() => navigate(-1)} className="btn-secondary">
          <Icon icon={faArrowLeft} className="h-3.5 w-3.5 rtl:-scale-x-100" />
          {t("enseignantDetails.back")}
        </button>
      </PageHeader>

      {loading ? (
        <div className="skeleton h-48 w-full max-w-xl" />
      ) : !e ? (
        <Muted>{t("enseignants.notFound")}</Muted>
      ) : (
        <div className="max-w-xl">
          <Panel title={t("enseignantDetails.identity")}>
            <DetailList
              rows={[
                [t("enseignantDetails.id"), e.id],
                [t("enseignantDetails.username"), e.username],
                [t("enseignantDetails.nom"), e.nom],
                [t("enseignantDetails.prenom"), e.prenom],
                [t("enseignantDetails.email"), e.email],
                [t("enseignantDetails.tel"), e.tel],
                [t("enseignantDetails.specialite"), e.specialite ?? ""],
                [t("enseignantDetails.description"), e.description ?? ""],
              ]}
            />
          </Panel>
        </div>
      )}
    </>
  );
}
