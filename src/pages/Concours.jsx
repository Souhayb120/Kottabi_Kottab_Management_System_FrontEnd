import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { useTranslation } from "react-i18next";
import { faPen, faTrash } from "../lib/icons";
import api from "../api/Api";
import usePagedList from "../hooks/usePagedList";
import { invalidateOptions, OPTIONS } from "../hooks/useOptions";
import { NIVEAUX, today, formatDate } from "../lib/format";
import Modal from "../components/Modal";
import ConfirmDelete from "../components/ConfirmDelete";
import Pagination from "../components/Pagination";
import { ActionButton, EmptyRow, ErrorRow, Field, PageHeader, SkeletonRows } from "../components/ui";

const URL = "api/concour";

export default function Concours() {
  const { t } = useTranslation();
  const [niveau, setNiveau] = useState("ALL");
  const [modal, setModal] = useState(null); // { type: "create" | "edit" | "delete", concour? }

  const list = usePagedList(
    niveau === "ALL" ? URL : `${URL}/findConcourByType`,
    niveau === "ALL" ? {} : { type: niveau },
  );

  const { register, handleSubmit, reset, formState } = useForm();
  const { errors, isSubmitting } = formState;
  const required = { required: t("common.required") };

  const close = () => setModal(null);
  const afterChange = (message) => {
    toast.success(message);
    invalidateOptions(OPTIONS.concours);
    close();
    list.reload();
  };

  const openForm = (c) => {
    reset(
      c
        ? { nom: c.nom, description: c.description ?? "", dateCreation: c.dateCreation, niveauHifz: c.niveauHifz }
        : { nom: "", description: "", dateCreation: today(), niveauHifz: "" },
    );
    setModal({ type: c ? "edit" : "create", concour: c });
  };

  const save = async (data) => {
    const editing = modal.type === "edit";
    try {
      if (editing) await api.put(`${URL}/${modal.concour.id}`, data);
      else await api.post(URL, data);
      afterChange(t(editing ? "concours.updateSuccess" : "concours.createSuccess"));
    } catch {
      toast.error(t(editing ? "concours.updateError" : "concours.createError"));
    }
  };

  const remove = async () => {
    try {
      await api.delete(`${URL}/${modal.concour.id}`);
      afterChange(t("concours.deleteSuccess"));
    } catch {
      toast.error(t("concours.deleteError"));
    }
  };

  const niveauOptions = Object.entries(NIVEAUX).map(([value, key]) => (
    <option key={value} value={value}>
      {t(key)}
    </option>
  ));

  return (
    <>
      <PageHeader title={t("concours.title")}>
        <button onClick={() => openForm()} className="btn">
          {t("concours.add")}
        </button>
      </PageHeader>

      <div className="toolbar">
        <select
          value={niveau}
          onChange={(e) => setNiveau(e.target.value)}
          className="input-trad w-48"
          aria-label={t("concours.niveauHifz")}
        >
          <option value="ALL">{t("concours.filterAll")}</option>
          {niveauOptions}
        </select>
      </div>

      <div className="table-shell">
        <table className="tbl">
          <thead>
            <tr>
              <th>{t("concours.id")}</th>
              <th>{t("concours.nom")}</th>
              <th>{t("concours.dateCreation")}</th>
              <th>{t("concours.niveauHifz")}</th>
              <th className="text-end">{t("concours.participants")}</th>
              <th className="text-end">{t("concours.actions")}</th>
            </tr>
          </thead>
          <tbody>
            {list.loading ? (
              <SkeletonRows cols={6} />
            ) : list.error ? (
              <ErrorRow cols={6} onRetry={list.reload} />
            ) : list.items.length === 0 ? (
              <EmptyRow cols={6}>{t("concours.noConcours")}</EmptyRow>
            ) : (
              list.items.map((c) => (
                <tr key={c.id}>
                  <td className="num">{c.id}</td>
                  <td className="cell-strong">{c.nom}</td>
                  <td data-label={t("concours.dateCreation")} className="cell-muted">{formatDate(c.dateCreation)}</td>
                  <td data-label={t("concours.niveauHifz")}>
                    <span className="badge badge-warn">{NIVEAUX[c.niveauHifz] ? t(NIVEAUX[c.niveauHifz]) : "—"}</span>
                  </td>
                  <td data-label={t("concours.participants")} className="num text-end">{c.participantCount ?? 0}</td>
                  <td>
                    <div className="row-actions">
                      <ActionButton icon={faPen} label={t("common.edit")} tone="gold" onClick={() => openForm(c)} />
                      <ActionButton icon={faTrash} label={t("common.delete")} tone="danger" onClick={() => setModal({ type: "delete", concour: c })} />
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
        <Pagination {...list} onChange={list.setPage} />
      </div>

      <Modal
        open={modal?.type === "create" || modal?.type === "edit"}
        onClose={close}
        title={t(modal?.type === "edit" ? "concours.editTitle" : "concours.createTitle")}
      >
        <form onSubmit={handleSubmit(save)} className="form-grid">
          <Field label={t("concours.nomLabel")} error={errors.nom}>
            <input className="input-trad" {...register("nom", required)} />
          </Field>
          <Field label={t("concours.dateLabel")} error={errors.dateCreation}>
            <input type="date" className="input-trad" {...register("dateCreation", required)} />
          </Field>
          <Field label={t("concours.niveauLabel")} error={errors.niveauHifz} className="sm:col-span-2">
            <select className="input-trad" {...register("niveauHifz", required)}>
              <option value="">{t("concours.selectNiveauPlaceholder")}</option>
              {niveauOptions}
            </select>
          </Field>
          <Field label={t("concours.descriptionLabel")} className="sm:col-span-2">
            <textarea rows={3} className="input-trad" {...register("description")} />
          </Field>
          <div className="form-actions">
            <button type="submit" disabled={isSubmitting} className="btn">
              {t("common.save")}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDelete
        open={modal?.type === "delete"}
        onClose={close}
        onConfirm={remove}
        title={t("concours.deleteConfirmTitle")}
        message={t("concours.deleteConfirmMessage", {
          nom: modal?.concour?.nom,
          results: modal?.concour?.participantCount ?? 0,
        })}
      />
    </>
  );
}
