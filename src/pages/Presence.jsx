import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { useTranslation } from "react-i18next";
import { faPen, faTrash } from "../lib/icons";
import api from "../api/Api";
import usePagedList from "../hooks/usePagedList";
import useOptions, { OPTIONS } from "../hooks/useOptions";
import { fullName, STATUTS, today, formatDate } from "../lib/format";
import Modal from "../components/Modal";
import ConfirmDelete from "../components/ConfirmDelete";
import Pagination from "../components/Pagination";
import { StatutBadge, StatutOptions } from "../components/Statut";
import { ActionButton, EmptyRow, ErrorRow, Field, PageHeader, SearchBox, SkeletonRows } from "../components/ui";

const URL = "api/presence";

export default function Presence() {
  const { t } = useTranslation();
  const eleves = useOptions(OPTIONS.eleves);
  const [search, setSearch] = useState("");
  const [statut, setStatut] = useState("ALL");
  const [counts, setCounts] = useState({});
  const [modal, setModal] = useState(null); // { type: "create" | "edit" | "delete", presence? }

  const list = usePagedList(
    search ? `${URL}/eleve/${encodeURIComponent(search)}` : statut !== "ALL" ? `${URL}/filterPresence` : URL,
    !search && statut !== "ALL" ? { statut } : {},
  );

  const loadCounts = useCallback(async () => {
    const counts = await api.get(`${URL}/counts`).then((r) => r.data).catch(() => ({}));
    setCounts(counts);
  }, []);

  useEffect(() => {
    loadCounts();
  }, [loadCounts]);

  const createForm = useForm();
  const editForm = useForm();
  const required = { required: t("common.required") };

  const close = () => setModal(null);
  const afterChange = (message) => {
    toast.success(message);
    close();
    list.reload();
    loadCounts();
  };

  const create = async (data) => {
    try {
      await api.post(URL, { ...data, eleveId: Number(data.eleveId) });
      afterChange(t("presence.createSuccess"));
    } catch (err) {
      // 409: this élève already has a presence on that date
      if (err.response?.status === 409) toast.error(t("presence.duplicate"));
      else toast.error(t("presence.createError"));
    }
  };

  const update = async ({ statut: newStatut }) => {
    try {
      await api.put(`${URL}/${modal.presence.id}`, null, { params: { statut: newStatut } });
      afterChange(t("presence.updateSuccess"));
    } catch {
      toast.error(t("presence.updateError"));
    }
  };

  const remove = async () => {
    try {
      await api.delete(`${URL}/${modal.presence.id}`);
      afterChange(t("presence.deleteSuccess"));
    } catch {
      toast.error(t("presence.deleteError"));
    }
  };

  const openCreate = () => {
    createForm.reset({ date: today(), statut: "PRESENT", eleveId: "" });
    setModal({ type: "create" });
  };

  const openEdit = (presence) => {
    editForm.reset({ statut: presence.statut });
    setModal({ type: "edit", presence });
  };

  const editing = modal?.type === "edit" ? modal.presence : null;
  const { errors } = createForm.formState;

  return (
    <>
      <PageHeader title={t("presence.title")}>
        <button onClick={openCreate} className="btn">
          {t("presence.add")}
        </button>
      </PageHeader>

      <div className="toolbar">
        <SearchBox placeholder={t("presence.searchPlaceholder")} onSearch={setSearch} />
        <select
          value={statut}
          onChange={(e) => setStatut(e.target.value)}
          disabled={Boolean(search)}
          className="input-trad w-40"
          aria-label={t("presence.statut")}
        >
          <option value="ALL">{t("presence.filterAll")}</option>
          <StatutOptions />
        </select>
      </div>

      <div className="mb-4 flex flex-wrap gap-2">
        {STATUTS.map((s) => (
          <StatutBadge key={s} statut={s} count={counts[s] ?? 0} />
        ))}
      </div>

      <div className="table-shell">
        <table className="tbl">
          <thead>
            <tr>
              <th>{t("presence.id")}</th>
              <th>{t("presence.eleve")}</th>
              <th>{t("presence.date")}</th>
              <th>{t("presence.statut")}</th>
              <th className="text-end">{t("presence.actions")}</th>
            </tr>
          </thead>
          <tbody>
            {list.loading ? (
              <SkeletonRows cols={5} />
            ) : list.error ? (
              <ErrorRow cols={5} onRetry={list.reload} />
            ) : list.items.length === 0 ? (
              <EmptyRow cols={5}>{search ? t("presence.notFound") : t("presence.noPresence")}</EmptyRow>
            ) : (
              list.items.map((p) => (
                <tr key={p.id}>
                  <td className="num">{p.id}</td>
                  <td>
                    <span className="cell-strong">{fullName(p.eleve)}</span>
                    <span className="ms-2 text-[13px] text-(--text-muted)">({p.eleve?.username})</span>
                  </td>
                  <td data-label={t("presence.date")} className="cell-muted">{formatDate(p.date)}</td>
                  <td data-label={t("presence.statut")}>
                    <StatutBadge statut={p.statut} />
                  </td>
                  <td>
                    <div className="row-actions">
                      <ActionButton icon={faPen} label={t("common.edit")} tone="gold" onClick={() => openEdit(p)} />
                      <ActionButton icon={faTrash} label={t("common.delete")} tone="danger" onClick={() => setModal({ type: "delete", presence: p })} />
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
        <Pagination {...list} onChange={list.setPage} />
      </div>

      <Modal open={modal?.type === "create"} onClose={close} title={t("presence.createTitle")}>
        <form onSubmit={createForm.handleSubmit(create)} className="space-y-4">
          <Field label={t("presence.selectEleve")} error={errors.eleveId}>
            <select className="input-trad" {...createForm.register("eleveId", required)}>
              <option value="">{t("presence.selectElevePlaceholder")}</option>
              {eleves.map((e) => (
                <option key={e.id} value={e.id}>
                  {fullName(e)} ({e.username})
                </option>
              ))}
            </select>
          </Field>
          <Field label={t("presence.dateLabel")} error={errors.date}>
            <input type="date" className="input-trad" {...createForm.register("date", required)} />
          </Field>
          <Field label={t("presence.statut")}>
            <select className="input-trad" {...createForm.register("statut")}>
              <StatutOptions />
            </select>
          </Field>
          <div className="form-actions">
            <button type="submit" disabled={createForm.formState.isSubmitting} className="btn">
              {t("common.save")}
            </button>
          </div>
        </form>
      </Modal>

      <Modal open={Boolean(editing)} onClose={close} title={t("presence.editTitle")}>
        {editing && (
          <form onSubmit={editForm.handleSubmit(update)} className="space-y-4">
            <div className="callout">
              <div className="font-medium text-(--text)">
                {fullName(editing.eleve)} ({editing.eleve?.username})
              </div>
              <div className="mt-0.5 text-(--text-muted)">{formatDate(editing.date)}</div>
            </div>
            <Field label={t("presence.statut")}>
              <select className="input-trad" {...editForm.register("statut")}>
                <StatutOptions />
              </select>
            </Field>
            <div className="form-actions">
              <button type="submit" disabled={editForm.formState.isSubmitting} className="btn">
                {t("common.save")}
              </button>
            </div>
          </form>
        )}
      </Modal>

      <ConfirmDelete
        open={modal?.type === "delete"}
        onClose={close}
        onConfirm={remove}
        title={t("presence.deleteConfirmTitle")}
        message={t("presence.deleteConfirmMessage", {
          eleve: fullName(modal?.presence?.eleve),
          date: formatDate(modal?.presence?.date),
        })}
      />
    </>
  );
}
