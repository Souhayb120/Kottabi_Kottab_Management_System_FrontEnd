import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import Icon from "../components/Icon";
import {
  faBookQuran, faCalendarCheck, faChalkboardUser, faCheck, faChildren,
  faFileLines, faGlobe, faTrophy, faUser, faUserShield,
} from "../lib/icons";
import demoVideo from "../assets/demo.mp4";
import demoPoster from "../assets/demo-poster.jpg";

const ROLES = [["Admin", faUserShield], ["Teacher", faChalkboardUser], ["Student", faChildren]];
const FEATURES = [faCalendarCheck, faBookQuran, faUser, faTrophy, faFileLines, faGlobe];

export default function Landing() {
  const { t, i18n } = useTranslation();
  const l = (key) => t(`landing.${key}`);
  const isAr = i18n.language === "ar";

  return (
    <div className="landing">
      <header className="landing-header">
        <div className="landing-wrap flex h-16 items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-3 font-semibold">
            <img src="/logo.svg" alt="" className="brand-mark" />
            {l("titleApp")}
          </Link>

          <nav className="hidden items-center gap-7 text-sm text-white/75 md:flex">
            <a href="#demo" className="hover:text-white">{l("navDemo")}</a>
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

        <section id="demo" className="landing-section landing-wrap text-center">
          <h2>{l("demoTitle")}</h2>
          <p className="-mt-5 mb-8 text-(--text-2)">{l("demoText")}</p>
          <div className="landing-video">
            {/* No audio track; preload="none" keeps the 0.9 MB off the first load. */}
            <video src={demoVideo} poster={demoPoster} controls playsInline preload="none" />
          </div>
        </section>

        <section id="roles" className="landing-section landing-wrap">
          <h2>{l("rolesTitle")}</h2>
          <div className="landing-cards md:grid-cols-3">
            {ROLES.map(([role, icon]) => (
              <article key={role} className="landing-card">
                <span className="landing-card-icon"><Icon icon={icon} /></span>
                <h3 className="landing-term">{l(`role${role}Title`)}</h3>
                <ul className="landing-checks">
                  {[1, 2, 3].map((n) => (
                    <li key={n}>
                      <Icon icon={faCheck} />
                      {l(`role${role}${n}`)}
                    </li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </section>

        <section id="features" className="bg-(--surface)">
          <div className="landing-section landing-wrap">
            <h2>{l("featuresTitle")}</h2>
            <dl className="landing-cards sm:grid-cols-2 lg:grid-cols-3">
              {FEATURES.map((icon, i) => (
                <div key={i} className="landing-card">
                  <span className="landing-card-icon"><Icon icon={icon} /></span>
                  <dt className="landing-term">{l(`f${i + 1}Title`)}</dt>
                  <dd>{l(`f${i + 1}Desc`)}</dd>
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
