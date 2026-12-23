import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./features/prototype/app";
import { ErrorScreen } from "./features/prototype/error-screen";
import { startAnalytics } from "./lib/analytics";
import "./app/globals.css";

startAnalytics();
createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ErrorScreen>
      <App />
    </ErrorScreen>
  </StrictMode>,
);
