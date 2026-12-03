import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Icon from "../components/Icon";
import {
  faArrowRight,
  faBookQuran,
  faCalendarCheck,
  faChalkboardUser,
  faCheck,
  faChildren,
  faFileLines,
  faGlobe,
  faLanguage,
  faTrophy,
  faUserGraduate,
  faUserShield,
} from "../lib/icons";

const ROLES = [
  { icon: faUserShield, title: "roleAdminTitle", points: ["roleAdmin1", "roleAdmin2", "roleAdmin3"] },
  { icon: faChalkboardUser, title: "roleTeacherTitle", points: ["roleTeacher1", "roleTeacher2", "roleTeacher3"] },
  { icon: faUserGraduate, title: "roleStudentTitle", points: ["roleStudent1", "roleStudent2", "roleStudent3"] },
];

const FEATURES = [
  { icon: faCalendarCheck, n: 1 },
  { icon: faBookQuran, n: 2 },
  { icon: faChildren, n: 3 },
  { icon: faTrophy, n: 4 },
  { icon: faFileLines, n: 5 },
  { icon: faLanguage, n: 6 },
];

function LoginLink({ children, className = "" }) {
  return (
    <Link to="/login" className={`btn ${className}`}>
      {children}
      <Icon icon={faArrowRight} className="h-3.5 w-3.5 rtl:-scale-x-100" />
    </Link>
  );
}

export default function Landing() {
  const { t, i18n } = useTranslation();
  const l = (key) => t(`landing.${key}`);
  const isAr = i18n.language === "ar";

  return (
    <div className="min-h-screen bg-(--bg) text-(--text)">
      <header className="sticky top-0 z-50 border-b border-(--border) bg-(--bg)/95 backdrop-blur">
        <div className="landing-wrap flex h-16 items-center justify-between">
          <Link to="/" className="flex items-center gap-3 font-semibold">
            <span className="brand-mark">
              <Icon icon={faBookQuran} className="h-4 w-4" />
            </span>
            {l("titleApp")}
          </Link>

          <nav className="hidden items-center gap-7 text-sm text-(--text-muted) md:flex">
            <a href="#roles" className="hover:text-(--text)">{l("navRoles")}</a>
            <a href="#features" className="hover:text-(--text)">{l("navFeatures")}</a>
          </nav>

          <div className="flex items-center gap-2">
            <button onClick={() => i18n.changeLanguage(isAr ? "fr" : "ar")} className="btn-secondary">
              <Icon icon={faGlobe} className="h-3.5 w-3.5" />
              {isAr ? "FR" : "عربي"}
            </button>
            <LoginLink>{l("navLogin")}</LoginLink>
          </div>
        </div>
      </header>

      <main>
        <section className="border-b border-(--border)">
          <div className="landing-wrap max-w-3xl py-20 lg:py-28">
            <p className="text-xs font-medium tracking-[0.18em] text-(--accent-strong) uppercase">{l("heroBadge")}</p>
            <p className="font-display mt-6 text-2xl leading-relaxed text-(--brand)">{l("heroAyah")}</p>
            <p className="mt-1 text-[11px] text-(--text-muted)">{l("heroAyahRef")}</p>
            <h1 className="mt-8 text-4xl leading-[1.1] font-semibold tracking-tight sm:text-5xl">
              {l("heroTitle1")} <span className="text-(--brand)">{l("heroTitle2")}</span>
            </h1>
            <p className="mt-6 max-w-xl text-base leading-7 text-(--text-muted)">{l("heroText")}</p>
            <LoginLink className="mt-8">{l("ctaButton")}</LoginLink>
          </div>
        </section>

        <section id="roles" className="scroll-mt-20 border-b border-(--border) py-20">
          <div className="landing-wrap">
            <h2 className="text-3xl font-semibold tracking-tight">{l("rolesTitle")}</h2>
            <div className="mt-10 grid gap-8 md:grid-cols-3">
              {ROLES.map((role) => (
                <article key={role.title}>
                  <span className="feature-icon">
                    <Icon icon={role.icon} className="h-4 w-4" />
                  </span>
                  <h3 className="mt-3 font-semibold">{l(role.title)}</h3>
                  <ul className="mt-3 space-y-2">
                    {role.points.map((p) => (
                      <li key={p} className="flex gap-3 text-sm leading-6 text-(--text-muted)">
                        <Icon icon={faCheck} className="mt-1.5 h-3 w-3 shrink-0 text-(--brand)" />
                        {l(p)}
                      </li>
                    ))}
                  </ul>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section id="features" className="scroll-mt-20 border-b border-(--border) bg-(--surface) py-20">
          <div className="landing-wrap">
            <h2 className="text-3xl font-semibold tracking-tight">{l("featuresTitle")}</h2>
            <div className="mt-10 grid gap-x-10 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map(({ icon, n }) => (
                <article key={n} className="flex gap-4">
                  <span className="feature-icon">
                    <Icon icon={icon} className="h-3.5 w-3.5" />
                  </span>
                  <div>
                    <h3 className="text-sm font-semibold">{l(`f${n}Title`)}</h3>
                    <p className="mt-1 text-sm leading-6 text-(--text-muted)">{l(`f${n}Desc`)}</p>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>

        <section className="py-16">
          <div className="landing-wrap flex flex-col gap-6 md:flex-row md:items-center md:justify-between">
            <div>
              <h2 className="text-2xl font-semibold">{l("ctaTitle")}</h2>
              <p className="mt-2 text-sm text-(--text-muted)">{l("ctaText")}</p>
            </div>
            <LoginLink className="self-start md:self-auto">{l("ctaButton")}</LoginLink>
          </div>
        </section>
      </main>

      <footer className="footer">
        © {new Date().getFullYear()} Kottabi — {l("footerRights")}
      </footer>
    </div>
  );
}
