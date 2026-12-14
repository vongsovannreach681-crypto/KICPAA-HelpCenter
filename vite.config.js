import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";
import geminiHandler from "./api/gemini.js";

const geminiDevApi = {
  name: "gemini-dev-api",
  configureServer(server) {
    server.middlewares.use("/api/gemini", async (req, res) => {
      if (req.method !== "POST") {
        res.statusCode = 405;
        res.setHeader("Allow", "POST");
        res.end(JSON.stringify({ success: false, error: "Method not allowed" }));
        return;
      }

      try {
        let rawBody = "";
        for await (const chunk of req) {
          rawBody += chunk;
          if (rawBody.length > 200_000) {
            res.statusCode = 413;
            res.end(JSON.stringify({ success: false, error: "Request too large" }));
            return;
          }
        }
        req.body = JSON.parse(rawBody || "{}");

        const response = {
          status(statusCode) {
            res.statusCode = statusCode;
            return this;
          },
          setHeader(name, value) {
            res.setHeader(name, value);
            return this;
          },
          json(body) {
            res.setHeader("Content-Type", "application/json");
            res.end(JSON.stringify(body));
          },
        };

        await geminiHandler(req, response);
      } catch {
        res.statusCode = 400;
        res.setHeader("Content-Type", "application/json");
        res.end(JSON.stringify({ success: false, error: "Invalid request" }));
      }
    });
  },
};

export default defineConfig(({ command, mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  if (!process.env.GEMINI_API_KEY && env.GEMINI_API_KEY) {
    process.env.GEMINI_API_KEY = env.GEMINI_API_KEY;
  }

  return {
    // In development, serve from "/" so localhost:5173/admin/betaBot doesn't 404.
    // In production builds, use "/ATQHelp/" (unless on Vercel).
    base: process.env.VERCEL === "1" || command === "serve" ? "/" : "/ATQHelp/",
    plugins: [react(), tailwindcss(), geminiDevApi],
    server: { allowedHosts: true },
  };
});
