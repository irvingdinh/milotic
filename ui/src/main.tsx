import "./styles/globals.css";
import "./lib/firebase";

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import { AuthProvider } from "@/components/auth-provider.tsx";
import { ThemeProvider } from "@/components/theme-provider.tsx";
import { TooltipProvider } from "@/components/ui/tooltip.tsx";

import { Router } from "./router";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <ThemeProvider>
      <AuthProvider>
        <TooltipProvider>
          <Router />
        </TooltipProvider>
      </AuthProvider>
    </ThemeProvider>
  </StrictMode>,
);
