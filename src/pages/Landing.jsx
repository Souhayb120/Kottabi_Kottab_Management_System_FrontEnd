import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Icon from "../components/Icon";
import { faGlobe } from "../lib/icons";

const ROLES = ["Admin", "Teacher", "Student"];
const FEATURES = [1, 2, 3, 4, 5, 6];

export default function Landing() {
  const { t, i18n } = useTranslation();
  const l = (key) => t(`landing.${key}`);
  const isAr = i18n.language === "ar";

  return (
    <div className="landing">
      <header className="landing-header">
        <div className="landing-wrap flex h-16 items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-3 font-semibold">
            <img src="/favicon.svg" alt="" className="brand-mark" />
            {l("titleApp")}
          </Link>

          <nav className="hidden items-center gap-7 text-sm text-white/75 md:flex">
            <a href="#roles" className="hover:text-white">{l("navRoles")}</a>
            <a href="#features" className="hover:text-white">{l("navFeatures")}</a>
          </nav>

          <div className="flex items-center gap-2">
            <button onClick={() => i18n.changeLanguage(isAr ? "fr" : "ar")} className="topbar-btn">
              <Icon icon={faGlobe} className="h-3.5 w-3.5" />
              {isAr ? "FR" : "عربي"}
            </button>
            <Link to="/login" className="topbar-btn whitespace-nowrap">{l("navLogin")}</Link>
          </div>
        </div>
      </header>

      <main>
        <section className="landing-hero">
          <div className="landing-wrap landing-hero-grid">
            <div>
              <h1>
                {l("heroTitle1")} {l("heroTitle2")}
              </h1>
              <p>{l("heroText")}</p>
              <Link to="/login" className="btn btn-gold mt-8">{l("ctaButton")}</Link>
            </div>
            <figure className="lawh">
              <blockquote lang="ar" dir="rtl">{l("heroAyah")}</blockquote>
              <figcaption>{l("heroAyahRef")}</figcaption>
            </figure>
          </div>
        </section>

        <section id="roles" className="landing-section landing-wrap">
          <h2>{l("rolesTitle")}</h2>
          <div className="grid gap-10 md:grid-cols-3">
            {ROLES.map((role) => (
              <article key={role}>
                <h3 className="landing-term">{l(`role${role}Title`)}</h3>
                <ul className="ruled mt-3">
                  {[1, 2, 3].map((n) => (
                    <li key={n}>{l(`role${role}${n}`)}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>

        <section id="features" className="bg-(--surface)">
          <div className="landing-section landing-wrap">
            <h2>{l("featuresTitle")}</h2>
            <dl className="landing-features">
              {FEATURES.map((n) => (
                <div key={n}>
                  <dt className="landing-term">{l(`f${n}Title`)}</dt>
                  <dd>{l(`f${n}Desc`)}</dd>
                </div>
              ))}
            </dl>
          </div>
        </section>

        <section className="landing-wrap flex flex-wrap items-center justify-between gap-6 py-14">
          <div>
            <h2 className="landing-term">{l("ctaTitle")}</h2>
            <p className="mt-1 text-(--text-2)">{l("ctaText")}</p>
          </div>
          <Link to="/login" className="btn">{l("ctaButton")}</Link>
        </section>
      </main>

      <footer className="footer">
        © {new Date().getFullYear()} Kottabi — {l("footerRights")}
      </footer>
    </div>
  );
}
