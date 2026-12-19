import React from "react";
import { useLanguage } from "../../shared/i18n/LanguageContext";
import { useShelves } from "../../app/AppContext";
import ShelfActions from "./ShelfActions";

/** The top of a shelf's page: how many books it holds, and the rename / delete menu. */
function ShelfHero({ name, onRenamed, onDeleted }) {
  const { t } = useLanguage();
  const { shelfBooks } = useShelves();
  const count = (shelfBooks[name] || []).length;

  return (
    <section className="pk-shelfhero" aria-label={t("shelfHero.label", { name })}>
      <p className="pk-shelfhero__count">{t(count === 1 ? "shelfHero.one" : "shelfHero.many", { count })}</p>
      <ShelfActions name={name} onRenamed={onRenamed} onDeleted={onDeleted} />
    </section>
  );
}

export default ShelfHero;
