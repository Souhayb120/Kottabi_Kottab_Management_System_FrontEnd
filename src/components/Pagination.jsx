import { useTranslation } from "react-i18next";
import Icon from "./Icon";
import { faChevronLeft, faChevronRight } from "../lib/icons";
import { PAGE_SIZE } from "../hooks/usePagedList";

// Shows at most 5 page numbers around the current page.
const visiblePages = (page, totalPages) => {
  const start = Math.max(0, Math.min(page - 2, totalPages - 5));
  const end = Math.min(totalPages, start + 5);
  return Array.from({ length: end - start }, (_, i) => start + i);
};

export default function Pagination({ page, totalPages, totalElements, onChange }) {
  const { t } = useTranslation();
  if (totalPages <= 1) return null;

  const from = page * PAGE_SIZE + 1;
  const to = Math.min((page + 1) * PAGE_SIZE, totalElements);

  return (
    <nav className="pager" aria-label="pagination">
      <span className="text-[12px] text-(--text-muted)">
        {from}–{to} / {totalElements}
      </span>
      <div className="flex items-center gap-1">
        <button
          className="pager-btn"
          onClick={() => onChange(page - 1)}
          disabled={page === 0}
          aria-label={t("common.previous")}
        >
          <Icon icon={faChevronLeft} className="h-3 w-3 rtl:rotate-180" />
        </button>
        {visiblePages(page, totalPages).map((p) => (
          <button
            key={p}
            className="pager-btn"
            aria-current={p === page ? "page" : undefined}
            onClick={() => onChange(p)}
          >
            {p + 1}
          </button>
        ))}
        <button
          className="pager-btn"
          onClick={() => onChange(page + 1)}
          disabled={page >= totalPages - 1}
          aria-label={t("common.next")}
        >
          <Icon icon={faChevronRight} className="h-3 w-3 rtl:rotate-180" />
        </button>
      </div>
    </nav>
  );
}
