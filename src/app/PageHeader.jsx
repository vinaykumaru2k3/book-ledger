import React from "react";
import { ArrowLeft, Search } from "lucide-react";
import { useLanguage } from "../shared/i18n/LanguageContext";
import ThemePicker from "../features/theme/ThemePicker";
import NavLink from "./shell/NavLink";

/**
 * Page title on the left; "search or jump" and the theme switch on the right.
 * `back` ({ view, label }) adds a "← label" link above the title; `extra` renders page-specific controls.
 */
function PageHeader({ title, onOpenCommand, extra, back, onNavigate }) {
  const { t } = useLanguage();

  return (
    <header className="pk-header">
      <div className="pk-header__titles">
        {back && (
          <NavLink view={back.view} onNavigate={onNavigate} className="pk-backlink">
            <ArrowLeft size={14} aria-hidden="true" />
            <span>{back.label}</span>
          </NavLink>
        )}
        <h1 className="pk-title">{title}</h1>
      </div>

      <div className="pk-header__actions">
        {extra}
        <button type="button" className="pk-search-trigger" onClick={onOpenCommand}>
          <Search size={16} aria-hidden="true" />
          <span>{t("command.open")}</span>
          <kbd aria-hidden="true">/</kbd>
        </button>
        <ThemePicker />
      </div>
    </header>
  );
}

export default PageHeader;
