
import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import Monitoring from "./Monitoring.jsx";

function Root() {
  const currentPath = window.location.pathname;

  if (currentPath === "/monitoring") {
    return <Monitoring />;
  }

  return <App />;
}

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <Root />
  </StrictMode>
);