import { useState } from "react";
import { useTranslation } from "react-i18next";
import Icon from "./Icon";
import { faMagnifyingGlass } from "../lib/icons";

export function PageHeader({ title, sub, children }) {
  return (
    <div className="page-header">
      <div>
        <h1 className="page-title">{title}</h1>
        {sub && <p className="page-sub">{sub}</p>}
      </div>
      {children}
    </div>
  );
}

/** Search on Enter; clearing the field resets the search. */
export function SearchBox({ placeholder, onSearch }) {
  const { t } = useTranslation();
  const [value, setValue] = useState("");

  return (
    <form
      role="search"
      className="searchbox"
      onSubmit={(e) => {
        e.preventDefault();
        onSearch(value.trim());
      }}
    >
      <Icon icon={faMagnifyingGlass} className="search-ico" />
      <input
        type="search"
        aria-label={t("common.search")}
        placeholder={placeholder}
        value={value}
        onChange={(e) => {
          setValue(e.target.value);
          if (!e.target.value.trim()) onSearch("");
        }}
        className="input-trad"
      />
    </form>
  );
}

export function Field({ label, error, className = "", children }) {
  return (
    <label className={`block ${className}`}>
      <span className="label-trad">{label}</span>
      {children}
      {error && <span className="field-error">{error.message}</span>}
    </label>
  );
}

export function ActionButton({ icon, label, onClick, tone = "green" }) {
  return (
    <button type="button" onClick={onClick} title={label} className={`btn-xs btn-xs-${tone}`}>
      <Icon icon={icon} />
      <span className="btn-xs-label">{label}</span>
    </button>
  );
}

export function SkeletonRows({ cols, rows = 5 }) {
  return Array.from({ length: rows }, (_, i) => (
    <tr key={i}>
      <td colSpan={cols}>
        <div className="skeleton h-4 w-full" />
      </td>
    </tr>
  ));
}

export function EmptyRow({ cols, children }) {
  return (
    <tr>
      <td colSpan={cols} className="empty-cell">
        {children}
      </td>
    </tr>
  );
}

export function ErrorRow({ cols, onRetry }) {
  const { t } = useTranslation();
  return (
    <tr>
      <td colSpan={cols} className="empty-cell" role="alert">
        <p className="m-0 mb-3">{t("common.listError")}</p>
        <button type="button" onClick={onRetry} className="btn-secondary">
          {t("common.retry")}
        </button>
      </td>
    </tr>
  );
}

export function Panel({ title, action, children }) {
  return (
    <section className="panel">
      <header className="panel-head">
        <h2 className="panel-title">{title}</h2>
        {action}
      </header>
      <div className="panel-body">{children}</div>
    </section>
  );
}

/** Definition list of label/value pairs. Rows with a null/undefined value are skipped. */
export function DetailList({ rows }) {
  return (
    <dl className="m-0 max-w-md">
      {rows
        .filter(([, value]) => value != null)
        .map(([label, value]) => (
          <div key={label} className="dl">
            <dt>{label}</dt>
            <dd>{value === "" ? "—" : value}</dd>
          </div>
        ))}
    </dl>
  );
}

export function Muted({ children }) {
  return <p className="m-0 text-[13px] text-(--text-muted)">{children}</p>;
}
