import React from "react";
import { AlertCircle, Check } from "lucide-react";

/** A short confirmation ("success") or problem ("error") in the corner of the screen. */
function Toast({ message, type = "success" }) {
  if (!message) return null;
  const isError = type === "error";
  return (
    <div className={`pk-toast${isError ? " pk-toast--error" : ""}`} role={isError ? "alert" : "status"}>
      {isError ? <AlertCircle size={17} aria-hidden="true" /> : <Check size={17} aria-hidden="true" />}
      <span>{message}</span>
    </div>
  );
}

export default Toast;
