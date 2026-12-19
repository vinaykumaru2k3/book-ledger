import React from "react";
import { Plus } from "lucide-react";
import Button from "../../shared/pk/Button";
import { useLanguage } from "../../shared/i18n/LanguageContext";
import { useUi } from "../AppContext";
import { DESTINATIONS, isActiveDestination } from "../nav";
import AccountMenu from "./AccountMenu";
import NavLink from "./NavLink";

/**
 * The sidebar: app name, the three destinations, "Add book" and the account
 * menu. Below 760px wide it lays out as a bar across the top (CSS only).
 */
function NavRail({ view, onNavigate }) {
  const { t } = useLanguage();
  const { openNewBook } = useUi();

  return (
    <nav className="pk-rail" aria-label={t("nav.main")}>
      <NavLink view="home" onNavigate={onNavigate} className="pk-rail__brand">
        Pustaka
      </NavLink>

      <ul className="pk-rail__list">
        {DESTINATIONS.map(({ id, labelKey, icon: Icon }) => {
          const active = isActiveDestination(id, view);
          return (
            <li key={id}>
              <NavLink view={id} active={active} onNavigate={onNavigate} className={active ? "pk-rail__link pk-rail__link--active" : "pk-rail__link"}>
                <Icon size={18} aria-hidden="true" />
                <span>{t(labelKey)}</span>
              </NavLink>
            </li>
          );
        })}
      </ul>

      <Button variant="primary" icon={Plus} className="pk-rail__add" onClick={openNewBook}>
        {t("action.addBook")}
      </Button>

      <div className="pk-rail__foot">
        <AccountMenu showName />
      </div>
    </nav>
  );
}

export default NavRail;
