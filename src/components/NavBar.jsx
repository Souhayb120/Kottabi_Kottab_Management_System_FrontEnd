
import { useTranslation } from "react-i18next";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import {
  faCalendarDays,
  faGlobe,
  faMosque,
} from "@fortawesome/free-solid-svg-icons";

import AuthService from "../services/AuthService";

function Topbar() {
  const { t, i18n } = useTranslation();

  const username = AuthService.getUsername();
  const role = AuthService.getRole();

  const changeLanguage = () => {
    if (i18n.language === "ar") {
      i18n.changeLanguage("fr");
    } else {
      i18n.changeLanguage("ar");
    }
  };

  const getInitials = () => {
    if (!username) {
      return "U";
    }

    return username.substring(0, 2).toUpperCase();
  };

  const getDate = () => {
    let language = "fr-FR";

    if (i18n.language === "ar") {
      language = "ar-EG";
    }

    const today = new Date();

    return today.toLocaleDateString(language, {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  return (
    <div className="topbar">

      <div className="hidden items-center gap-3 text-[13px] sm:flex">

        <span className="flex items-center gap-2 font-medium text-white">
          <FontAwesomeIcon
            icon={faMosque}
            className="h-4 w-4 text-[#d9b45f]"
          />

          {t("landing.schoolTitle")}
        </span>

        <span className="topbar-split"></span>

        <span className="flex items-center gap-1.5 text-xs text-white/60">
          <FontAwesomeIcon
            icon={faCalendarDays}
            className="h-3.5 w-3.5"
          />

          <span className="capitalize">
            {getDate()}
          </span>
        </span>

      </div>

      <div className="flex items-center gap-3">

        <button
          onClick={changeLanguage}
          className="flex items-center gap-1.5 rounded-md border border-white/20 bg-white/5 px-2.5 py-1.5 text-[11.5px] font-medium text-[#e3c472] transition-colors hover:bg-white/10 hover:text-white"
        >
          <FontAwesomeIcon
            icon={faGlobe}
            className="h-3.5 w-3.5"
          />

          {i18n.language === "ar" ? "FR" : "عربي"}
        </button>

        <div className="avatar">
          {getInitials()}
        </div>

        <div className="hidden leading-tight sm:block ">

          <div className="text-[13px] font-medium text-white">
            {username || "Utilisateur"}
          </div>

          <div className="text-[10.5px] uppercase tracking-wide text-white/45">
            {role || t("topbar.profile", "Profile")}
          </div>

        </div>

      </div>

    </div>
  );
}

export default Topbar;
