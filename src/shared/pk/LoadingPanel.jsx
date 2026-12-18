import React from "react";
import BookLoader from "./BookLoader";

/** In-page wait, e.g. while a lazily loaded page arrives. */
function LoadingPanel({ label }) {
  return (
    <div className="pk-loadpanel" role="status">
      <BookLoader />
      <span>{label}</span>
    </div>
  );
}

export default LoadingPanel;
