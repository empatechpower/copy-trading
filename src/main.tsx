import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import App from "./App";
import { sourceFromEnv } from "./data/config";
import "./styles.css";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App source={sourceFromEnv()} />
  </StrictMode>,
);
