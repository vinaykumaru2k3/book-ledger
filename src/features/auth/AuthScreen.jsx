import React from "react";
import AuthCard from "./AuthCard";

/** Sign-in screen: the app's name above the sign-in card. */
function AuthScreen(cardProps) {
  return (
    <main className="pk-auth">
      <span className="pk-auth__brand">
        <img src="/stack-of-books.png" alt="" width="28" height="28" />
        <span>Pustaka</span>
      </span>
      <AuthCard {...cardProps} />
    </main>
  );
}

export default AuthScreen;
