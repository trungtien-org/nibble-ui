import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { NibbleProvider } from "nibble-ui";
import "./index.css";
import { App } from "./App";
import { I18nProvider } from "./i18n";

const rootElement = document.getElementById("root");
if (!rootElement) {
  throw new Error("Root element #root not found");
}

createRoot(rootElement).render(
  <StrictMode>
    <I18nProvider>
      <NibbleProvider
        defaultTheme="8bit"
        defaultMode="light"
        defaultSoundEnabled={false}
        defaultCrtEnabled={false}
        target="root"
        storageKey="nibble-ui-web"
      >
        <App />
      </NibbleProvider>
    </I18nProvider>
  </StrictMode>,
);
