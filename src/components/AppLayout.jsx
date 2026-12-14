import { Suspense, useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { toast } from "react-toastify";
import Icon from "./Icon";
import {
  faBars,
  faBookQuran,
  faCalendarCheck,
  faChalkboardUser,
  faChildren,
  faFileLines,
  faGlobe,
  faLock,
  faMedal,
  faRightFromBracket,
  faStarAndCrescent,
  faTrophy,
  faUser,
} from "../lib/icons";
import AuthService from "../services/AuthService";
import { invalidateOptions } from "../hooks/useOptions";

const RAIL_KEY = "sidebarRail";

const navFor = (role, username) => {
  const dashboard = { to: "/dashboard", key: "sidebar.dashboard", icon: faStarAndCrescent };
  if (role === "ELEVE") {
    return [dashboard, { to: `/eleve/details/${username}`, key: "sidebar.profile", icon: faUser }];
  }
  if (role === "ENSEIGNANT") {
    return [
      dashboard,
      { to: "/progress", key: "sidebar.progress", icon: faBookQuran },
      { to: "/participation", key: "sidebar.participation", icon: faMedal },
      { to: `/enseignant/details/${username}`, key: "sidebar.profile", icon: faUser },
    ];
  }
  return [
    dashboard,
    { to: "/eleve", key: "sidebar.students", icon: faChildren },
    { to: "/presence", key: "sidebar.presence", icon: faCalendarCheck },
    { to: "/enseignant", key: "sidebar.teachers", icon: faChalkboardUser },
    { to: "/progress", key: "sidebar.progress", icon: faBookQuran },
    { to: "/competitions", key: "sidebar.competitions", icon: faTrophy },
    { to: "/participation", key: "sidebar.participation", icon: faMedal },
    { to: "/reports", key: "sidebar.reports", icon: faFileLines },
  ];
};

export default function AppLayout() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { pathname } = useLocation();
  const [navOpen, setNavOpen] = useState(false);
  const [rail, setRail] = useState(() => localStorage.getItem(RAIL_KEY) === "true");
  const [lastPath, setLastPath] = useState(pathname);

  // Close the mobile drawer after navigating.
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setNavOpen(false);
  }

  const username = AuthService.getUsername();
  const role = AuthService.getRole();
  const isAr = i18n.language === "ar";

  const items = navFor(role, username);
  // After a reload the browser gives the path encoded.
  const active = items.findIndex(({ to }) => pathname === to || pathname === encodeURI(to));

  // Phone and tablet: open the drawer. Desktop: fold the sidebar to icons, or unfold it.
  const toggleMenu = () => {
    if (!window.matchMedia("(min-width: 1024px)").matches) return setNavOpen(true);
    localStorage.setItem(RAIL_KEY, String(!rail));
    setRail(!rail);
  };

  const logout = () => {
    AuthService.logout();
    invalidateOptions();
    toast.info(t("sidebar.loggedOut"));
    navigate("/login");
  };

  const date = new Date().toLocaleDateString(isAr ? "ar-EG" : "fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

  return (
    <div className={`app-layout ${rail ? "is-rail" : ""}`}>
      <aside className={`sidebar ${navOpen ? "is-open" : ""}`}>
        <div className="brand-block">
          <img src="/favicon.svg" alt="" className="brand-mark" />
          <div className="nav-label">
            <div className="font-display text-[17px] font-bold leading-none">{t("landing.titleApp")}</div>
            <div className="mt-1 text-[13px] text-white/70">{t("sidebar.tagline")}</div>
          </div>
        </div>

        <nav className="nav-list" aria-label={t("common.menu")}>
          {active >= 0 && <span className="nav-marker" style={{ "--i": active }} />}
          {items.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/eleve" || item.to === "/enseignant"}
              className="nav-item"
              title={rail ? t(item.key) : undefined}
            >
              <Icon icon={item.icon} className="h-4 w-4 shrink-0" />
              <span className="nav-label">{t(item.key)}</span>
            </NavLink>
          ))}
        </nav>

        <div className="mt-auto border-t border-white/10 px-2.5 py-3">
          <NavLink to="/change-password" className="nav-item" title={rail ? t("sidebar.changePassword") : undefined}>
            <Icon icon={faLock} className="h-4 w-4 shrink-0" />
            <span className="nav-label">{t("sidebar.changePassword")}</span>
          </NavLink>
          <button onClick={logout} className="nav-item w-full" title={rail ? t("sidebar.logout") : undefined}>
            <Icon icon={faRightFromBracket} className="h-4 w-4 shrink-0" />
            <span className="nav-label">{t("sidebar.logout")}</span>
          </button>
        </div>
      </aside>

      <div className={`sidebar-scrim ${navOpen ? "is-open" : ""}`} onClick={() => setNavOpen(false)} />

      <div className="main">
        <header className="topbar">
          <div className="flex items-center gap-3 text-[13px]">
            <button className="topbar-btn" onClick={toggleMenu} aria-label={t("common.menu")}>
              <Icon icon={faBars} className="h-4 w-4" />
            </button>
            <span className="hidden font-medium sm:inline">{t("landing.schoolTitle")}</span>
            <span className="hidden text-xs text-white/60 capitalize md:inline">{date}</span>
          </div>

          <div className="flex items-center gap-3">
            <button onClick={() => i18n.changeLanguage(isAr ? "fr" : "ar")} className="topbar-btn">
              <Icon icon={faGlobe} className="h-3.5 w-3.5" />
              {isAr ? "FR" : "عربي"}
            </button>
            <span className="avatar" aria-hidden="true">
              {(username || "U").slice(0, 2).toUpperCase()}
            </span>
            <div className="hidden leading-tight sm:block">
              <div className="text-[13px] font-medium">{username}</div>
              <div className="text-[13px] uppercase tracking-wide text-white/70">{role}</div>
            </div>
          </div>
        </header>

        <main className="content">
          <Suspense fallback={<div className="skeleton h-6 w-48" />}>
            <Outlet />
          </Suspense>
        </main>

        <footer className="footer">
          © {new Date().getFullYear()} Kottabi — {t("landing.footerRights")}
        </footer>
      </div>
    </div>
  );
}
