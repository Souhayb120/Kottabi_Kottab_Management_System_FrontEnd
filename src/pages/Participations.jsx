import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { useTranslation } from "react-i18next";
import { faPen, faTrash } from "../lib/icons";
import api from "../api/Api";
import AuthService from "../services/AuthService";
import usePagedList from "../hooks/usePagedList";
import useOptions, { OPTIONS } from "../hooks/useOptions";
import { fullName } from "../lib/format";
import Modal from "../components/Modal";
import ConfirmDelete from "../components/ConfirmDelete";
import Pagination from "../components/Pagination";
import { ActionButton, EmptyRow, ErrorRow, Field, PageHeader, SearchBox, SkeletonRows } from "../components/ui";

const URL = "api/participation";

const toPayload = (data) => ({
  note: Number(data.note),
  commentaire: data.commentaire || "",
  classement: Number(data.classement),
  concourId: Number(data.concourId),
  eleveId: Number(data.eleveId),
  enseignantId: Number(data.enseignantId),
});

export default function Participations() {
  const { t } = useTranslation();
  const isAdmin = AuthService.getRole() === "ADMIN";
  const isMine = (enseignant) => enseignant?.username === AuthService.getUsername();
  const eleves = useOptions(OPTIONS.eleves);
  // The backend lets an enseignant write only in their own name.
  const enseignants = useOptions(OPTIONS.enseignants).filter((e) => isAdmin || isMine(e));
  const concours = useOptions(OPTIONS.concours);
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState(null); // { type: "create" | "edit" | "delete", participation? }

  const list = usePagedList(search ? `${URL}/eleve/${encodeURIComponent(search)}` : URL);

  const { register, handleSubmit, reset, formState } = useForm();
  const { errors, isSubmitting } = formState;
  const required = { required: t("common.required") };

  const close = () => setModal(null);
  const afterChange = (message) => {
    toast.success(message);
    close();
    list.reload();
  };

  const openForm = (p) => {
    reset(
      p
        ? {
            note: p.note ?? "",
            commentaire: p.commentaire ?? "",
            classement: p.classement,
            concourId: p.concour?.id ?? "",
            eleveId: p.eleve?.id ?? "",
            enseignantId: p.enseignant?.id ?? "",
          }
        : {},
    );
    setModal({ type: p ? "edit" : "create", participation: p });
  };

  const save = async (data) => {
    const editing = modal.type === "edit";
    try {
      if (editing) await api.put(`${URL}/${modal.participation.id}`, toPayload(data));
      else await api.post(URL, toPayload(data));
      afterChange(t(editing ? "participation.updateSuccess" : "participation.createSuccess"));
    } catch (err) {
      // 409: this élève already has a result in this concours
      if (err.response?.status === 409) toast.error(t("participation.duplicate"));
      else toast.error(t(editing ? "participation.updateError" : "participation.createError"));
    }
  };

  const remove = async () => {
    try {
      await api.delete(`${URL}/${modal.participation.id}`);
      afterChange(t("participation.deleteSuccess"));
    } catch {
      toast.error(t("participation.deleteError"));
    }
  };

  const personSelect = (name, items, labelKey, placeholderKey) => (
    <Field label={t(labelKey)} error={errors[name]}>
      <select className="input-trad" {...register(name, required)}>
        <option value="">{t(placeholderKey)}</option>
        {items.map((e) => (
          <option key={e.id} value={e.id}>
            {fullName(e)} ({e.username})
          </option>
        ))}
      </select>
    </Field>
  );

  return (
    <>
      <PageHeader title={t("participation.title")}>
        {isAdmin && (
          <button onClick={() => openForm()} className="btn">
            {t("participation.add")}
          </button>
        )}
      </PageHeader>

      <div className="toolbar">
        <SearchBox placeholder={t("participation.searchPlaceholder")} onSearch={setSearch} />
      </div>

      <div className="table-shell">
        <table className="tbl">
          <thead>
            <tr>
              <th>{t("participation.id")}</th>
              <th>{t("participation.eleve")}</th>
              <th>{t("participation.concour")}</th>
              <th>{t("participation.note")}</th>
              <th className="text-end">{t("participation.classement")}</th>
              <th>{t("participation.commentaire")}</th>
              <th className="text-end">{t("participation.actions")}</th>
            </tr>
          </thead>
          <tbody>
            {list.loading ? (
              <SkeletonRows cols={7} />
            ) : list.error ? (
              <ErrorRow cols={7} onRetry={list.reload} />
            ) : list.items.length === 0 ? (
              <EmptyRow cols={7}>{search ? t("participation.notFound") : t("participation.noParticipations")}</EmptyRow>
            ) : (
              list.items.map((p) => (
                <tr key={p.id}>
                  <td className="num">{p.id}</td>
                  <td>
                    <span className="cell-strong">{fullName(p.eleve)}</span>
                    <span className="ms-2 text-[13px] text-(--text-muted)">({p.eleve?.username})</span>
                  </td>
                  <td data-label={t("participation.concour")}>
                    <span className="badge badge-warn">{p.concour?.nom || "—"}</span>
                  </td>
                  <td data-label={t("participation.note")}>
                    <span className="badge badge-ink">{p.note ?? "—"}</span>
                  </td>
                  <td data-label={t("participation.classement")} className="num text-end">{p.classement}</td>
                  <td data-label={t("participation.commentaire")} className="cell-muted cell-clip">{p.commentaire || "—"}</td>
                  <td>
                    <div className="row-actions">
                      {(isAdmin || isMine(p.enseignant)) && (
                        <ActionButton icon={faPen} label={t("common.edit")} tone="gold" onClick={() => openForm(p)} />
                      )}
                      {isAdmin && (
                        <ActionButton icon={faTrash} label={t("common.delete")} tone="danger" onClick={() => setModal({ type: "delete", participation: p })} />
                      )}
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
        title={t(modal?.type === "edit" ? "participation.editTitle" : "participation.createTitle")}
      >
        <form onSubmit={handleSubmit(save)} className="form-grid">
          {personSelect("eleveId", eleves, "participation.selectEleve", "participation.selectElevePlaceholder")}
          {personSelect("enseignantId", enseignants, "participation.selectEnseignant", "participation.selectEnseignantPlaceholder")}
          <Field label={t("participation.selectConcour")} error={errors.concourId} className="sm:col-span-2">
            <select className="input-trad" {...register("concourId", required)}>
              <option value="">{t("participation.selectConcourPlaceholder")}</option>
              {concours.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.nom}
                </option>
              ))}
            </select>
          </Field>
          <Field label={t("participation.noteLabel")} error={errors.note}>
            <input
              type="number"
              step="0.1"
              min={0}
              max={20}
              className="input-trad"
              {...register("note", {
                ...required,
                min: { value: 0, message: t("common.minValue", { min: 0 }) },
                max: { value: 20, message: t("common.maxValue", { max: 20 }) },
              })}
            />
          </Field>
          <Field label={t("participation.classementLabel")} error={errors.classement}>
            <input
              type="number"
              min={1}
              className="input-trad"
              {...register("classement", { ...required, min: { value: 1, message: t("common.minValue", { min: 1 }) } })}
            />
          </Field>
          <Field label={t("participation.commentaireLabel")} className="sm:col-span-2">
            <textarea rows={2} className="input-trad" {...register("commentaire")} />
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
        title={t("participation.deleteConfirmTitle")}
        message={t("participation.deleteConfirmMessage", {
          eleve: fullName(modal?.participation?.eleve),
          concour: modal?.participation?.concour?.nom,
        })}
      />
    </>
  );
}
