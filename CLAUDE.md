# Kottabi — Frontend

React SPA for a Quranic school (kottab). Auth-walled admin app: three roles (ADMIN, ENSEIGNANT, ELEVE), Arabic (RTL, default) and French.

Backend lives in a sibling repo: `../Kottabi_Kottab_Management_System_BackEnd` (Spring Boot, see its CLAUDE.md for the API). All requests go to relative `api/...` URLs: Vite proxies `/api` to `localhost:8080` in dev, nginx proxies to `kottabi:8080` in Docker.

## Commands

```bash
npm run dev       # http://localhost:5173 (needs the backend on :8080 for data)
npm run build     # must pass before committing
npm run lint      # oxlint, must be clean
```

There are no tests yet.

## Stack

React 19, Vite 8, React Router 7, Tailwind 4 (via `@tailwindcss/postcss`), axios, react-hook-form (built-in rules, no schema lib), i18next, react-toastify, jwt-decode. Icons: Font Awesome *data only* rendered by our own `components/Icon.jsx`.

Do not add a UI kit (MUI etc.), a schema library, or `@fortawesome/react-fontawesome`: they were removed to cut the bundle from 238 KB to about 150 KB gzip.

## Layout

```
src/
  main.jsx, App.jsx        routes; every page is React.lazy (its own chunk)
  i18n.js                  i18next setup, persists language in localStorage, sets <html dir/lang>
  locales/{ar,fr}.json     ALL user-facing text; keep both files in sync
  api/Api.js               axios instance: adds Bearer token, handles 401/403/network globally
  services/AuthService.js  token storage + JWT claims (sub = username, role = ROLE_X, exp)
  hooks/usePagedList.js    Spring Page<T> loader: page state, reload(), aborts stale requests
  hooks/useOptions.js      cached select options (élèves, enseignants, concours); call invalidateOptions() after writes
  lib/icons.js             per-icon Font Awesome imports (add new icons here)
  lib/format.js            STATUTS, NIVEAUX, fullName(), today()
  components/              AppLayout (sidebar+topbar, mobile drawer), Protected (route guard),
                           Modal (native <dialog>), ConfirmDelete, Pagination, Statut, Icon, ui.jsx (small primitives)
  pages/                   one file per route; CRUD forms live inside their page
  index.css                design tokens (:root) + component classes in @layer components
```

## Conventions

- Never hard-code UI text: add a key to both `locales/ar.json` and `locales/fr.json`. Shared words are under `common.*`.
- Use logical CSS/Tailwind properties (`ms-`, `pe-`, `start-`, `text-end`, `border-s`) so RTL works. Flip directional icons with `rtl:-scale-x-100`.
- A list page follows the `pages/Eleves.jsx` pattern: `usePagedList` + one `modal` state (`{ type, item }`) + one `useForm` + `ConfirmDelete`.
- Call sites show their own success/error toasts; `Api.js` only handles session expiry (401 → /login), 403 and network errors. Don't add a second toast for those.
- `mustChangePassword` (from login, or a 403 with `code: PASSWORD_CHANGE_REQUIRED`) is kept in localStorage; `Protected` sends every route to `/change-password` until it is cleared. A 429 on login means the account is locked (`Retry-After`, seconds).
- Roles in the frontend are unprefixed (`AuthService.getRole()` → `"ADMIN"`). Route access is declared in `App.jsx` with `<Protected roles={[...]} />`; the backend's `@PreAuthorize` is the real security boundary.
- Custom CSS classes go inside `@layer components` in `index.css`, otherwise they override Tailwind utilities such as `lg:hidden`.
