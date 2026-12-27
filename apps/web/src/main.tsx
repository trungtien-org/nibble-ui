import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { NibbleProvider } from "nibble-ui";
import "./index.css";
import { App } from "./App";

const rootElement = document.getElementById("root");
if (!rootElement) {
  throw new Error("Root element #root not found");
}

createRoot(rootElement).render(
  <StrictMode>
    <NibbleProvider defaultTheme="8bit" defaultMode="light" storageKey="nibble-ui-preview">
      <App />
    </NibbleProvider>
  </StrictMode>,
);
