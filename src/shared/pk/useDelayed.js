import { useEffect, useState } from "react";

/** True once `ms` have passed since mount, so quick waits never flash a loader. */
export function useDelayed(ms = 300) {
  const [ready, setReady] = useState(false);
  useEffect(() => {
    const id = setTimeout(() => setReady(true), ms);
    return () => clearTimeout(id);
  }, [ms]);
  return ready;
}
