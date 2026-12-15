# Kottabi — Frontend

React SPA for a Quranic school (kottab). Auth-walled admin app: three roles (ADMIN, ENSEIGNANT, ELEVE), Arabic (RTL, default) and French.

Backend lives in a sibling repo: `../Kottabi_Kottab_Management_System_BackEnd` (Spring Boot, see its CLAUDE.md for the API). All requests go to relative `api/...` URLs: Vite proxies `/api` to `localhost:8080` in dev, nginx proxies to `kottabi:8080` in Docker.

Current state and next steps for both repos: see the start of the backend's CLAUDE.md. Deploy both together.

## Commands

```bash
npm run dev       # http://localhost:5173 (needs the backend on :8080 for data)
npm run build     # must pass before committing
npm run lint      # oxlint, must be clean
```

There are no tests yet.

## Stack

React 19, Vite 8, React Router 7, Tailwind 4 (via `@tailwindcss/postcss`), axios, react-hook-form (built-in rules, no schema lib), i18next, react-toastify, jwt-decode. Icons: Font Awesome *data only* rendered by our own `components/Icon.jsx`.

Do not add a UI kit (MUI etc.), a schema library, or `@fortawesome/react-fontawesome`: they were removed to cut the first load from ~238 KB to ~150 KB gzip.

## Layout

```
src/
  main.jsx, App.jsx        routes; every page is React.lazy (its own chunk)
  i18n.js                  i18next setup, persists language in localStorage, sets <html dir/lang>
  locales/{ar,fr}.json     ALL user-facing text; keep both files in sync
  api/Api.js               axios instance: adds Bearer token; handles 401, 403 (incl. PASSWORD_CHANGE_REQUIRED) and network errors globally; a request the app cancelled itself is not a network error
  services/AuthService.js  token + mustChangePassword in localStorage, JWT claims (sub = username, role = ROLE_X, exp)
  hooks/usePagedList.js    Spring Page<T> loader: page state, reload(), aborts stale requests
  hooks/useOptions.js      cached select options (élèves, enseignants, concours; size=1000, the backend's max); call invalidateOptions() after writes
  lib/icons.js             per-icon Font Awesome imports (add new icons here)
  lib/format.js            STATUTS, NIVEAUX, fullName(), today(), formatDate()
  components/              AppLayout (sidebar+topbar; from 640px the sidebar is a strip of icons that slides open over the page on hover or keyboard focus; on phones the menu button opens it as a drawer), Protected (route guard),
                           ForgotPassword (account, emailed code, new password: three steps inside the login card), Recitation (a surah and its verses), Modal (native <dialog>), ConfirmDelete, ResetPassword (admin emails a new password), Pagination, Statut, Icon, ui.jsx (small primitives)
  pages/                   one file per route; CRUD forms live inside their page. ChangePassword is open to every role
  index.css                design tokens (:root) + component classes in @layer components
```

## Conventions

- Never hard-code UI text: add a key to both `locales/ar.json` and `locales/fr.json`. Shared words are under `common.*` (`required`, `minValue`, `maxValue`...).
- Use logical CSS/Tailwind properties (`ms-`, `pe-`, `start-`, `text-end`, `border-s`) so RTL works. Flip directional icons with `rtl:-scale-x-100`.
- A list page follows the `pages/Eleves.jsx` pattern: `usePagedList` + one `modal` state (`{ type, item }`) + one `useForm` + `ConfirmDelete`.
- Forms mirror the backend's rules (the backend is the real check): notes 0–20, verses `versetFin >= versetDebut`, passwords ≥ 8 characters.
- A list shows `ErrorRow` (with retry) when `list.error` is set, never the empty message. Dates go through `formatDate`, a surah and its verses through `Recitation`.
- Tables adapt to their own width (`@container` rules in `index.css`): on a phone each row becomes a block, so give every `<td>` a `data-label` except the id, the title cell and the actions. `cell-extra` hides a column on tablets.
- Call sites show their own success/error toasts; `Api.js` only handles session expiry (401 → /login), 403 and network errors. Don't add a second toast for those. A 409 means a duplicate (presence on the same day, result in the same concours): show the page's `duplicate` message.
- An ENSEIGNANT writes only in their own name: Progression and Participations offer only themselves in the teacher list and show the edit button only on their own rows (the backend enforces it). A row's `enseignant` can be null (deleted teacher).
- A student's progressions and presences arrive newest first: the latest is `[0]`.
- Roll call (`pages/Appel.jsx`, `/presence/appel`, ADMIN and ENSEIGNANT): every student starts as PRESENT; only new or changed lines go to `PUT api/presence/appel`, which saves all or nothing (404 if a student was deleted meanwhile).
- Roles in the frontend are unprefixed (`AuthService.getRole()` → `"ADMIN"`). Route access is declared in `App.jsx` with `<Protected roles={[...]} />`; the backend's `@PreAuthorize` is the real security boundary.
- Custom CSS classes go inside `@layer components` in `index.css`, otherwise they override Tailwind utilities such as `lg:hidden`.

## Auth flow

- Login stores the token and `mustChangePassword`. While it is set (from login, or a 403 with `code: PASSWORD_CHANGE_REQUIRED`), `Protected` sends every route to `/change-password`; a successful change clears it.
- 401 anywhere except login → logout and /login. A 429 on login means the account is locked after failed attempts (`Retry-After` in seconds).
