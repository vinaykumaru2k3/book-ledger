import React from "react";
import { useDelayed } from "./useDelayed";

/** Full-page wait, shown before the app has anything to draw. The label appears only if the wait passes 300ms. */
function LoadingScreen({ label }) {
  const show = useDelayed();
  return (
    <div className="pk-loadscreen" role="status">
      {show && <p className="pk-loadscreen__label">{label}</p>}
    </div>
  );
}

export default LoadingScreen;
