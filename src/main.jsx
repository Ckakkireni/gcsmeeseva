import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router-dom";
import App from "./App.jsx";
import { ServiceSettingsProvider } from "./context/ServiceSettingsContext.jsx";
import "./index.css";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <BrowserRouter>
      <ServiceSettingsProvider>
        <App />
      </ServiceSettingsProvider>
    </BrowserRouter>
  </StrictMode>,
);