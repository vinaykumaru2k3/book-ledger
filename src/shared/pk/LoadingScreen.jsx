import React from "react";
import BookLoader from "./BookLoader";

/** Full-page wait, shown before the app has anything to draw. */
function LoadingScreen({ label }) {
  return (
    <div className="pk-loadscreen" role="status">
      <BookLoader />
      <p className="pk-loadscreen__label">{label}</p>
    </div>
  );
}

export default LoadingScreen;
