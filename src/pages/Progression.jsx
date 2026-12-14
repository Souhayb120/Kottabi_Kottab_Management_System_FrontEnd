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
import Recitation from "../components/Recitation";
import Pagination from "../components/Pagination";
import { ActionButton, EmptyRow, ErrorRow, Field, PageHeader, SearchBox, SkeletonRows } from "../components/ui";

const URL = "api/progressions";

const toPayload = (data) => ({
  sourat: data.sourat,
  versetDebut: Number(data.versetDebut),
  versetFin: Number(data.versetFin),
  eleveId: Number(data.eleveId),
  enseignantId: Number(data.enseignantId),
});

export default function Progression() {
  const { t } = useTranslation();
  const isAdmin = AuthService.getRole() === "ADMIN";
  const isMine = (enseignant) => enseignant?.username === AuthService.getUsername();
  const eleves = useOptions(OPTIONS.eleves);
  // The backend lets an enseignant write only in their own name.
  const enseignants = useOptions(OPTIONS.enseignants).filter((e) => isAdmin || isMine(e));
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState(null); // { type: "create" | "edit" | "delete", progression? }

  const list = usePagedList(search ? `${URL}/eleve/${encodeURIComponent(search)}` : URL);

  const { register, handleSubmit, reset, getValues, formState } = useForm();
  const { errors, isSubmitting } = formState;
  const required = { required: t("common.required") };
  const verse = { ...required, min: { value: 1, message: t("common.minValue", { min: 1 }) } };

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
            sourat: p.sourat,
            versetDebut: p.versetDebut,
            versetFin: p.versetFin,
            eleveId: p.eleve?.id ?? "",
            enseignantId: p.enseignant?.id ?? "",
          }
        : { enseignantId: isAdmin ? "" : (enseignants[0]?.id ?? "") },
    );
    setModal({ type: p ? "edit" : "create", progression: p });
  };

  const save = async (data) => {
    const editing = modal.type === "edit";
    try {
      if (editing) await api.put(`${URL}/${modal.progression.id}`, toPayload(data));
      else await api.post(URL, toPayload(data));
      afterChange(t(editing ? "progression.updateSuccess" : "progression.createSuccess"));
    } catch {
      toast.error(t(editing ? "progression.updateError" : "progression.createError"));
    }
  };

  const remove = async () => {
    try {
      await api.delete(`${URL}/${modal.progression.id}`);
      afterChange(t("progression.deleteSuccess"));
    } catch {
      toast.error(t("progression.deleteError"));
    }
  };

  return (
    <>
      <PageHeader title={t("progression.title")}>
        <button onClick={() => openForm()} className="btn">
          {t("progression.add")}
        </button>
      </PageHeader>

      <div className="toolbar">
        <SearchBox placeholder={t("progression.searchPlaceholder")} onSearch={setSearch} />
      </div>

      <div className="table-shell">
        <table className="tbl">
          <thead>
            <tr>
              <th>{t("progression.id")}</th>
              <th>{t("progression.eleve")}</th>
              <th>{t("progression.sourate")}</th>
              <th>{t("progression.enseignant")}</th>
              <th className="text-end">{t("progression.actions")}</th>
            </tr>
          </thead>
          <tbody>
            {list.loading ? (
              <SkeletonRows cols={5} />
            ) : list.error ? (
              <ErrorRow cols={5} onRetry={list.reload} />
            ) : list.items.length === 0 ? (
              <EmptyRow cols={5}>{search ? t("progression.notFound") : t("progression.noProgressions")}</EmptyRow>
            ) : (
              list.items.map((p) => (
                <tr key={p.id}>
                  <td className="num">{p.id}</td>
                  <td>
                    <span className="cell-strong">{fullName(p.eleve)}</span>
                    <span className="ms-2 text-[13px] text-(--text-muted)">({p.eleve?.username})</span>
                  </td>
                  <td data-label={t("progression.sourate")}>
                    <Recitation progression={p} />
                  </td>
                  <td data-label={t("progression.enseignant")} className="cell-muted">{fullName(p.enseignant)}</td>
                  <td>
                    <div className="row-actions">
                      {(isAdmin || isMine(p.enseignant)) && (
                        <ActionButton icon={faPen} label={t("common.edit")} tone="gold" onClick={() => openForm(p)} />
                      )}
                      {isAdmin && (
                        <ActionButton icon={faTrash} label={t("common.delete")} tone="danger" onClick={() => setModal({ type: "delete", progression: p })} />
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
        title={t(modal?.type === "edit" ? "progression.editTitle" : "progression.createTitle")}
      >
        <form onSubmit={handleSubmit(save)} className="form-grid">
          <Field label={t("progression.selectEleve")} error={errors.eleveId}>
            <select className="input-trad" {...register("eleveId", required)}>
              <option value="">{t("progression.selectElevePlaceholder")}</option>
              {eleves.map((e) => (
                <option key={e.id} value={e.id}>
                  {fullName(e)} ({e.username})
                </option>
              ))}
            </select>
          </Field>
          <Field label={t("progression.selectEnseignant")} error={errors.enseignantId}>
            <select className="input-trad" {...register("enseignantId", required)}>
              <option value="">{t("progression.selectEnseignantPlaceholder")}</option>
              {enseignants.map((e) => (
                <option key={e.id} value={e.id}>
                  {fullName(e)} ({e.username})
                </option>
              ))}
            </select>
          </Field>
          <Field label={t("progression.sourateLabel")} error={errors.sourat} className="sm:col-span-2">
            <input className="input-trad" {...register("sourat", required)} />
          </Field>
          <Field label={t("progression.versetDebutLabel")} error={errors.versetDebut}>
            <input type="number" min={1} className="input-trad" {...register("versetDebut", verse)} />
          </Field>
          <Field label={t("progression.versetFinLabel")} error={errors.versetFin}>
            <input
              type="number"
              min={1}
              className="input-trad"
              {...register("versetFin", {
                ...verse,
                validate: (v) =>
                  Number(v) >= Number(getValues("versetDebut")) ||
                  t("common.minValue", { min: getValues("versetDebut") }),
              })}
            />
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
        title={t("progression.deleteConfirmTitle")}
        message={t("progression.deleteConfirmMessage", {
          eleve: fullName(modal?.progression?.eleve),
          sourat: modal?.progression?.sourat,
          debut: modal?.progression?.versetDebut,
          fin: modal?.progression?.versetFin,
        })}
      />
    </>
  );
}
