import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { useTranslation } from "react-i18next";
import { faEye, faLock, faPen, faTrash } from "../lib/icons";
import api from "../api/Api";
import usePagedList from "../hooks/usePagedList";
import { invalidateOptions, OPTIONS } from "../hooks/useOptions";
import Modal from "../components/Modal";
import ConfirmDelete from "../components/ConfirmDelete";
import ResetPassword from "../components/ResetPassword";
import Pagination from "../components/Pagination";
import { ActionButton, DetailList, EmptyRow, ErrorRow, Field, PageHeader, SearchBox, SkeletonRows } from "../components/ui";

const URL = "api/enseignant";
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Enseignants() {
  const { t } = useTranslation();
  const [search, setSearch] = useState("");
  const [modal, setModal] = useState(null); // { type: "create" | "edit" | "password" | "delete" | "view", enseignant? }

  const list = usePagedList(search ? `${URL}/specialite/${encodeURIComponent(search)}` : URL);

  const { register, handleSubmit, reset, formState } = useForm();
  const { errors, isSubmitting } = formState;
  const required = { required: t("common.required") };

  const close = () => setModal(null);
  const afterChange = (message) => {
    toast.success(message);
    invalidateOptions(OPTIONS.enseignants);
    close();
    list.reload();
  };

  const openForm = (enseignant) => {
    reset(enseignant ?? {});
    setModal({ type: enseignant ? "edit" : "create", enseignant });
  };

  const save = async (data) => {
    const editing = modal.type === "edit";
    try {
      if (editing) await api.put(`${URL}/${modal.enseignant.id}`, data);
      else await api.post(URL, data);
      afterChange(t(editing ? "enseignants.updateSuccess" : "enseignants.createSuccess"));
    } catch {
      toast.error(t(editing ? "enseignants.updateError" : "enseignants.createError"));
    }
  };

  const remove = async () => {
    try {
      await api.delete(`${URL}/${modal.enseignant.id}`);
      afterChange(t("enseignants.deleteSuccess"));
    } catch {
      toast.error(t("enseignants.deleteError"));
    }
  };

  const viewed = modal?.type === "view" ? modal.enseignant : null;

  return (
    <>
      <PageHeader title={t("enseignants.title")}>
        <button onClick={() => openForm()} className="btn">
          {t("enseignants.add")}
        </button>
      </PageHeader>

      <div className="toolbar">
        <SearchBox placeholder={t("enseignants.searchPlaceholder")} onSearch={setSearch} />
      </div>

      <div className="table-shell">
        <table className="tbl">
          <thead>
            <tr>
              <th>{t("enseignants.id")}</th>
              <th>{t("enseignants.username")}</th>
              <th>{t("enseignants.nom")}</th>
              <th>{t("enseignants.prenom")}</th>
              <th>{t("enseignants.email")}</th>
              <th className="cell-extra">{t("enseignants.tel")}</th>
              <th className="cell-extra">{t("enseignants.specialite")}</th>
              <th className="text-end">{t("enseignants.actions")}</th>
            </tr>
          </thead>
          <tbody>
            {list.loading ? (
              <SkeletonRows cols={8} />
            ) : list.error ? (
              <ErrorRow cols={8} onRetry={list.reload} />
            ) : list.items.length === 0 ? (
              <EmptyRow cols={8}>{search ? t("enseignants.notFound") : t("enseignants.empty")}</EmptyRow>
            ) : (
              list.items.map((e) => (
                <tr key={e.id}>
                  <td className="num">{e.id}</td>
                  <td className="cell-strong">{e.username}</td>
                  <td data-label={t("enseignants.nom")}>{e.nom}</td>
                  <td data-label={t("enseignants.prenom")}>{e.prenom}</td>
                  <td data-label={t("enseignants.email")} className="cell-muted">{e.email}</td>
                  <td data-label={t("enseignants.tel")} className="cell-muted cell-extra">{e.tel}</td>
                  <td data-label={t("enseignants.specialite")} className="cell-extra">
                    <span className="badge badge-ink">{e.specialite}</span>
                  </td>
                  <td>
                    <div className="row-actions">
                      <ActionButton icon={faEye} label={t("common.view")} onClick={() => setModal({ type: "view", enseignant: e })} />
                      <ActionButton icon={faPen} label={t("common.edit")} tone="gold" onClick={() => openForm(e)} />
                      <ActionButton icon={faLock} label={t("resetPassword.action")} onClick={() => setModal({ type: "password", enseignant: e })} />
                      <ActionButton icon={faTrash} label={t("common.delete")} tone="danger" onClick={() => setModal({ type: "delete", enseignant: e })} />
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
        title={t(modal?.type === "edit" ? "enseignants.editTitle" : "enseignants.createTitle")}
      >
        <form onSubmit={handleSubmit(save)} className="form-grid">
          <Field label={t("enseignants.username")} error={errors.username}>
            <input className="input-trad" {...register("username", required)} />
          </Field>
          <Field label={t("enseignants.nom")} error={errors.nom}>
            <input className="input-trad" {...register("nom", required)} />
          </Field>
          <Field label={t("enseignants.prenom")} error={errors.prenom}>
            <input className="input-trad" {...register("prenom", required)} />
          </Field>
          <Field label={t("enseignants.email")} error={errors.email}>
            <input
              type="email"
              className="input-trad"
              {...register("email", { ...required, pattern: { value: EMAIL, message: t("common.invalidEmail") } })}
            />
          </Field>
          <Field label={t("enseignants.tel")} error={errors.tel}>
            <input type="tel" className="input-trad" {...register("tel", required)} />
          </Field>
          <Field label={t("enseignants.specialite")} error={errors.specialite}>
            <input className="input-trad" {...register("specialite", required)} />
          </Field>
          <Field label={t("enseignants.description")} error={errors.description} className="sm:col-span-2">
            <textarea rows={2} className="input-trad" {...register("description", required)} />
          </Field>
          <div className="form-actions">
            <button type="submit" disabled={isSubmitting} className="btn">
              {t("common.save")}
            </button>
          </div>
        </form>
      </Modal>

      <Modal open={Boolean(viewed)} onClose={close} title={`${t("enseignants.seeTitle")} — ${viewed?.username ?? ""}`}>
        {viewed && (
          <DetailList
            rows={[
              [t("enseignants.id"), viewed.id],
              [t("enseignants.username"), viewed.username],
              [t("enseignants.nom"), viewed.nom],
              [t("enseignants.prenom"), viewed.prenom],
              [t("enseignants.email"), viewed.email],
              [t("enseignants.tel"), viewed.tel],
              [t("enseignants.specialite"), viewed.specialite],
              [t("enseignants.description"), viewed.description],
            ]}
          />
        )}
      </Modal>

      <ResetPassword user={modal?.type === "password" ? modal.enseignant : null} onClose={close} />

      <ConfirmDelete
        open={modal?.type === "delete"}
        onClose={close}
        onConfirm={remove}
        title={t("enseignants.deleteConfirmTitle")}
        message={t("enseignants.deleteConfirmMessage", { username: modal?.enseignant?.username ?? "" })}
      />
    </>
  );
}
