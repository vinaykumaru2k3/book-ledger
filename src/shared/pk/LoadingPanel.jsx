import React from "react";
import { useDelayed } from "./useDelayed";

/** In-page wait, e.g. while a lazily loaded page arrives. The label appears only if the wait passes 300ms. */
function LoadingPanel({ label }) {
  const show = useDelayed();
  return (
    <div className="pk-loadpanel" role="status">
      {show && <span>{label}</span>}
    </div>
  );
}

export default LoadingPanel;
