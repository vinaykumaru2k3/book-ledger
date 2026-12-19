import React from "react";
import LoadingScreen from "../shared/pk/LoadingScreen";
import { translate } from "../shared/i18n/translate";
import AuthScreen from "../features/auth/AuthScreen";
import { ThemeProvider } from "../features/theme/ThemeContext";
import { AppProvider, useAuth } from "./AppContext";
import { usePathRoute } from "./usePathRoute";
import Workspace from "./Workspace";

/** Decides what to show: loading, sign-in, or the workspace. */
function AppGate() {
  const auth = useAuth();
  const [view, navigate, location] = usePathRoute();

  if (!auth.authReady) return <LoadingScreen label={translate("loading.connecting")} />;
  if (auth.user) return <Workspace view={view} navigate={navigate} location={location} />;
  return (
    <AuthScreen
      error={auth.authError}
      onEmailSubmit={auth.signInWithEmail}
      onGoogleSignIn={auth.signInWithGoogle}
      onResetPassword={auth.resetPassword}
    />
  );
}

export default function App() {
  return (
    <AppProvider>
      <ThemeProvider>
        <AppGate />
      </ThemeProvider>
    </AppProvider>
  );
}
