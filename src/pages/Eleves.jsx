import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { toast } from "react-toastify";
import { useTranslation } from "react-i18next";
import Icon from "../components/Icon";
import { faArrowDownWideShort, faArrowUpWideShort, faEye, faLock, faPen, faTrash } from "../lib/icons";
import api from "../api/Api";
import usePagedList from "../hooks/usePagedList";
import { invalidateOptions, OPTIONS } from "../hooks/useOptions";
import Modal from "../components/Modal";
import ConfirmDelete from "../components/ConfirmDelete";
import ResetPassword from "../components/ResetPassword";
import Pagination from "../components/Pagination";
import { formatDate } from "../lib/format";
import { ActionButton, EmptyRow, ErrorRow, Field, PageHeader, SearchBox, SkeletonRows } from "../components/ui";

const URL = "api/eleve";
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function Eleves() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [search, setSearch] = useState("");
  const [direction, setDirection] = useState("asc");
  const [modal, setModal] = useState(null); // { type: "create" | "edit" | "password" | "delete", eleve? }

  const list = usePagedList(
    search ? `${URL}/username/${encodeURIComponent(search)}` : `${URL}/consulterEleves`,
    search ? {} : { direction },
  );

  const form = useForm();
  const { register, handleSubmit, reset, formState } = form;
  const { errors, isSubmitting } = formState;
  const required = { required: t("common.required") };

  const close = () => setModal(null);
  const afterChange = (message) => {
    toast.success(message);
    invalidateOptions(OPTIONS.eleves);
    close();
    list.reload();
  };

  const openForm = (eleve) => {
    reset(eleve ?? {});
    setModal({ type: eleve ? "edit" : "create", eleve });
  };

  const save = async (data) => {
    const editing = modal.type === "edit";
    try {
      if (editing) await api.put(`${URL}/${modal.eleve.id}`, data);
      else await api.post(URL, data);
      afterChange(t(editing ? "eleves.updateSuccess" : "eleves.createSuccess"));
    } catch {
      toast.error(t(editing ? "eleves.updateError" : "eleves.createError"));
    }
  };

  const remove = async () => {
    try {
      await api.delete(`${URL}/${modal.eleve.id}`);
      afterChange(t("eleves.deleteSuccess"));
    } catch {
      toast.error(t("eleves.deleteError"));
    }
  };

  return (
    <>
      <PageHeader title={t("eleves.title")}>
        <button onClick={() => openForm()} className="btn">
          {t("eleves.add")}
        </button>
      </PageHeader>

      <div className="toolbar">
        <SearchBox placeholder={t("eleves.searchPlaceholder")} onSearch={setSearch} />
        {!search && (
          <button
            className="btn-secondary"
            onClick={() => setDirection((d) => (d === "asc" ? "desc" : "asc"))}
          >
            <Icon icon={direction === "asc" ? faArrowUpWideShort : faArrowDownWideShort} />
            {t(direction === "asc" ? "common.sortAsc" : "common.sortDesc")}
          </button>
        )}
      </div>

      <div className="table-shell">
        <table className="tbl">
          <thead>
            <tr>
              <th>{t("eleves.id")}</th>
              <th>{t("eleves.username")}</th>
              <th>{t("eleves.nom")}</th>
              <th>{t("eleves.prenom")}</th>
              <th>{t("eleves.email")}</th>
              <th className="cell-extra">{t("eleves.tel")}</th>
              <th className="cell-extra">{t("eleves.dateNaissance")}</th>
              <th className="text-end">{t("eleves.actions")}</th>
            </tr>
          </thead>
          <tbody>
            {list.loading ? (
              <SkeletonRows cols={8} />
            ) : list.error ? (
              <ErrorRow cols={8} onRetry={list.reload} />
            ) : list.items.length === 0 ? (
              <EmptyRow cols={8}>{search ? t("eleves.notFound") : t("eleves.empty")}</EmptyRow>
            ) : (
              list.items.map((eleve) => (
                <tr key={eleve.id}>
                  <td className="num">{eleve.id}</td>
                  <td className="cell-strong">{eleve.username}</td>
                  <td data-label={t("eleves.nom")}>{eleve.nom}</td>
                  <td data-label={t("eleves.prenom")}>{eleve.prenom}</td>
                  <td data-label={t("eleves.email")} className="cell-muted">{eleve.email}</td>
                  <td data-label={t("eleves.tel")} className="cell-muted cell-extra">{eleve.tel}</td>
                  <td data-label={t("eleves.dateNaissance")} className="cell-muted cell-extra">{formatDate(eleve.dateNaissance)}</td>
                  <td>
                    <div className="row-actions">
                      <ActionButton icon={faEye} label={t("common.view")} onClick={() => navigate(`/eleve/details/${eleve.username}`)} />
                      <ActionButton icon={faPen} label={t("common.edit")} tone="gold" onClick={() => openForm(eleve)} />
                      <ActionButton icon={faLock} label={t("resetPassword.action")} onClick={() => setModal({ type: "password", eleve })} />
                      <ActionButton icon={faTrash} label={t("common.delete")} tone="danger" onClick={() => setModal({ type: "delete", eleve })} />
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
        title={t(modal?.type === "edit" ? "eleves.editTitle" : "eleves.createTitle")}
      >
        <form onSubmit={handleSubmit(save)} className="form-grid">
          <Field label={t("eleves.username")} error={errors.username}>
            <input className="input-trad" {...register("username", required)} />
          </Field>
          <Field label={t("eleves.nom")} error={errors.nom}>
            <input className="input-trad" {...register("nom", required)} />
          </Field>
          <Field label={t("eleves.prenom")} error={errors.prenom}>
            <input className="input-trad" {...register("prenom", required)} />
          </Field>
          <Field label={t("eleves.email")} error={errors.email}>
            <input
              type="email"
              className="input-trad"
              {...register("email", { ...required, pattern: { value: EMAIL, message: t("common.invalidEmail") } })}
            />
          </Field>
          <Field label={t("eleves.tel")} error={errors.tel}>
            <input type="tel" className="input-trad" {...register("tel", required)} />
          </Field>
          <Field label={t("eleves.dateNaissance")} error={errors.dateNaissance}>
            <input type="date" className="input-trad" {...register("dateNaissance", required)} />
          </Field>
          <div className="form-actions">
            <button type="submit" disabled={isSubmitting} className="btn">
              {t("common.save")}
            </button>
          </div>
        </form>
      </Modal>

      <ResetPassword user={modal?.type === "password" ? modal.eleve : null} onClose={close} />

      <ConfirmDelete
        open={modal?.type === "delete"}
        onClose={close}
        onConfirm={remove}
        title={t("eleves.deleteConfirmTitle")}
        message={t("eleves.deleteConfirmMessage", { username: modal?.eleve?.username ?? "" })}
      />
    </>
  );
}
