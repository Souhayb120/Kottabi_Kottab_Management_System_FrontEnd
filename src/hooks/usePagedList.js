import { useCallback, useEffect, useState } from "react";
import api from "../api/Api";

export const PAGE_SIZE = 10;

const EMPTY = { items: [], totalPages: 0, totalElements: 0 };

/**
 * Loads a Spring `Page<T>` endpoint and keeps page state.
 * Changing `path` or `params` goes back to page 0. Stale responses are aborted.
 * An endpoint returning a single object (e.g. lookup by username) is shown as a one-row list.
 */
export default function usePagedList(path, params = {}) {
  const query = new URLSearchParams(params).toString();
  const key = `${path}?${query}`;

  const [page, setPage] = useState(0);
  const [lastKey, setLastKey] = useState(key);
  const [data, setData] = useState(EMPTY);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [version, setVersion] = useState(0);

  if (key !== lastKey) {
    setLastKey(key);
    setPage(0);
  }

  useEffect(() => {
    const controller = new AbortController();
    setLoading(true);

    const extra = query ? `&${query}` : "";
    api
      .get(`${path}?page=${page}&size=${PAGE_SIZE}${extra}`, { signal: controller.signal })
      .then(({ data: body }) => {
        if (Array.isArray(body?.content)) {
          setData({
            items: body.content,
            totalPages: body.totalPages,
            totalElements: body.totalElements,
          });
        } else {
          setData(body ? { items: [body], totalPages: 1, totalElements: 1 } : EMPTY);
        }
        setError(null);
        setLoading(false);
      })
      .catch((err) => {
        if (controller.signal.aborted) return;
        setData(EMPTY);
        // 404: a search by username that matches nobody, so an empty list.
        setError(err.response?.status === 404 ? null : err);
        setLoading(false);
      });

    return () => controller.abort();
  }, [path, query, page, version]);

  const reload = useCallback(() => setVersion((v) => v + 1), []);

  return { ...data, page, setPage, loading, error, reload };
}
