import React from "react";

/** Three pages turning: the app's loading mark. Decorative; the caller labels the wait. */
function BookLoader() {
  return (
    <div className="pk-bookloader" aria-hidden="true">
      <div className="pk-bookloader__page" />
      <div className="pk-bookloader__page" />
      <div className="pk-bookloader__page" />
    </div>
  );
}

export default BookLoader;
