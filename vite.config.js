import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig(({ command }) => ({
  // In development, serve from "/" so localhost:5173/admin/betaBot doesn't 404.
  // In production builds, use "/ATQHelp/" (unless on Vercel).
  base: process.env.VERCEL === "1" || command === "serve" ? "/" : "/ATQHelp/",
  plugins: [react(), tailwindcss()],
  server: { allowedHosts: true }
}));
