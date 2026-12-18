import React from "react";
import { translate as t } from "../i18n/translate";
import Button from "./Button";

/**
 * Last line of defence: a render error anywhere below shows a recovery screen
 * instead of a blank page (which is how earlier crashes looked to users).
 * It sits outside the language provider, so it reads the dictionary directly.
 */
export default class ErrorBoundary extends React.Component {
  state = { error: null };

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, info) {
    console.error("Unhandled UI error:", error, info.componentStack);
  }

  render() {
    if (!this.state.error) return this.props.children;
    return (
      <div className="pk-crash" role="alert">
        <h1 className="pk-crash__title">{t("error.title")}</h1>
        <p className="pk-crash__body">{t("error.body")}</p>
        <Button variant="primary" onClick={() => window.location.assign("/")}>
          {t("error.reload")}
        </Button>
      </div>
    );
  }
}
