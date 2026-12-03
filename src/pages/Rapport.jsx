import { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { useTranslation } from "react-i18next";
import Icon from "../components/Icon";
import { faDownload, faFileLines, faSpinner } from "../lib/icons";
import api from "../api/Api";
import useOptions, { OPTIONS } from "../hooks/useOptions";
import { fullName } from "../lib/format";
import adkar from "../assets/adkar";
import { PageHeader } from "../components/ui";

const TYPE_KEYS = { ayah: "rapport.typeAyah", hadith: "rapport.typeHadith", dhikr: "rapport.typeDhikr" };

const saveFile = (blob, name) => {
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = name;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
};

export default function Rapport() {
  const { t } = useTranslation();
  const eleves = useOptions(OPTIONS.eleves);
  const [eleveId, setEleveId] = useState("");
  const [generating, setGenerating] = useState(false);
  const [report, setReport] = useState(null); // { id, blob }
  const [adkarIndex, setAdkarIndex] = useState(0);

  // While the AI report is being written (can take a while), rotate a short dhikr.
  useEffect(() => {
    if (!generating) return;
    setAdkarIndex(Math.floor(Math.random() * adkar.length));
    const id = setInterval(() => setAdkarIndex((i) => (i + 1) % adkar.length), 4000);
    return () => clearInterval(id);
  }, [generating]);

  const generate = async () => {
    setGenerating(true);
    setReport(null);
    try {
      await api.post(`api/ai/rapport/${eleveId}`);
      const { data: blob } = await api.get(`api/ai/rapport/${eleveId}/file`, { responseType: "blob" });
      setReport({ id: eleveId, blob });
      saveFile(blob, `rapport-${eleveId}.pdf`);
      toast.success(t("rapport.generateSuccess"));
    } catch {
      toast.error(t("rapport.generateError"));
    } finally {
      setGenerating(false);
    }
  };

  const dhikr = adkar[adkarIndex];

  return (
    <>
      <PageHeader title={t("rapport.title")} sub={t("rapport.welcome")} />

      <section className="panel panel-body">
        <div className="flex flex-wrap items-end gap-3">
          <label className="flex min-w-56 flex-1 flex-col">
            <span className="label-trad">{t("rapport.selectEleve")}</span>
            <select
              value={eleveId}
              onChange={(e) => setEleveId(e.target.value)}
              disabled={generating}
              className="input-trad"
            >
              <option value="">{t("rapport.selectElevePlaceholder")}</option>
              {eleves.map((e) => (
                <option key={e.id} value={e.id}>
                  {fullName(e)} ({e.username})
                </option>
              ))}
            </select>
          </label>
          <button onClick={generate} disabled={!eleveId || generating} className="btn">
            <Icon icon={generating ? faSpinner : faFileLines} spin={generating} className="h-3.5 w-3.5" />
            {t(generating ? "rapport.generating" : "rapport.generate")}
          </button>
        </div>

        {generating && dhikr && (
          <div className="callout mt-5 flex flex-col items-center gap-3 px-6 py-7 text-center" aria-live="polite">
            <span className="badge badge-ink">{t(TYPE_KEYS[dhikr.type])}</span>
            <p className="font-display text-[17px] leading-[2.1] text-(--text)">{dhikr.arabic}</p>
            <span className="text-[11px] text-(--text-muted)">{dhikr.reference}</span>
          </div>
        )}

        {!generating && !report && <p className="mt-5 text-[13px] text-(--text-muted)">{t("rapport.resultPlaceholder")}</p>}

        {report && (
          <div className="mt-5 flex flex-wrap items-center justify-between gap-3 border-t border-(--border) pt-4">
            <p className="flex items-center gap-2 text-[13px] text-(--text-2)">
              <Icon icon={faFileLines} className="h-3.5 w-3.5 text-(--brand)" />
              {t("rapport.pdfSaved")}
            </p>
            <button onClick={() => saveFile(report.blob, `rapport-${report.id}.pdf`)} className="btn-secondary">
              <Icon icon={faDownload} className="h-3.5 w-3.5" />
              {t("rapport.download")}
            </button>
          </div>
        )}
      </section>
    </>
  );
}
