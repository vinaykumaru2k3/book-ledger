import React from "react";
import { Monitor, Moon, Sun } from "lucide-react";
import Segmented from "../../shared/pk/Segmented";
import { useLanguage } from "../../shared/i18n/LanguageContext";
import { useTheme } from "./ThemeContext";

/** Light / Dark / System switch for the page header. */
function ThemePicker() {
  const { t } = useLanguage();
  const { choice, setChoice } = useTheme();
  return (
    <Segmented
      label={t("theme.label")}
      value={choice}
      onChange={setChoice}
      options={[
        { value: "light", label: t("theme.light"), icon: Sun },
        { value: "dark", label: t("theme.dark"), icon: Moon },
        { value: "system", label: t("theme.system"), icon: Monitor },
      ]}
    />
  );
}

export default ThemePicker;
