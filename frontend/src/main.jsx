import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { AppProvider } from "./context/AppContext.jsx";
import App from "./App.jsx";
import "./assets/css/tokens.css";
import "./assets/css/base.css";
import "./assets/css/layout.css";
import "./assets/css/components.css";
import "./assets/css/responsive.css";
import "./assets/css/react-overrides.css";

createRoot(document.getElementById("root")).render(
  <StrictMode><AppProvider><App /></AppProvider></StrictMode>,
);
