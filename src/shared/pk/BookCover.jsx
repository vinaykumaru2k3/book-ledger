import React, { useState } from "react";
import { getCoverStyle, getInitials } from "../lib/cover";
import { translate } from "../i18n/translate";

/**
 * A book cover: the image, or (with no image, or one that fails to load) a
 * typeset cloth jacket with the title and author; small covers show initials.
 * size: "sm" | "md" | "lg", or "fluid" to fill its container (2:3).
 */
function BookCover({ book, size = "md", className = "" }) {
  // Remember which URL failed, so a new cover gets its own chance to load.
  const [failedUrl, setFailedUrl] = useState("");
  const title = book?.title || "";
  const showImage = book?.coverUrl && failedUrl !== book.coverUrl;

  return (
    <div
      className={["pk-cover", `pk-cover--${size}`, className].filter(Boolean).join(" ")}
      style={getCoverStyle(`${title}${book?.author || ""}`)}
      data-cover-id={book?.id}
    >
      {/* The jacket stays underneath, so a cover that is still loading is never a blank block.
          It is decoration: the title and author are painted by CSS from data attributes,
          so they are not read twice beside the real title. */}
      <div className="pk-cover__jacket" aria-hidden="true">
        <span className="pk-cover__initials">{getInitials(title)}</span>
        <span className="pk-cover__title" data-text={title} />
        {book?.author && <span className="pk-cover__author" data-text={book.author} />}
      </div>
      {showImage && <img src={book.coverUrl} alt={title ? translate("cover.alt", { title }) : translate("cover.altGeneric")} loading="lazy" onError={() => setFailedUrl(book.coverUrl)} />}
    </div>
  );
}

export default BookCover;
