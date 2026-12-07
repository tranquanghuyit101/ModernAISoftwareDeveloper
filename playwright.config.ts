import { defineConfig } from "@playwright/test";

const serverDb = "file:./e2e.db";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  use: {
    baseURL: "http://localhost:5173",
    trace: "on-first-retry",
  },
  webServer: [
    {
      command: "npm run dev -w server",
      url: "http://localhost:3000/health",
      reuseExistingServer: !process.env.CI,
      env: {
        NODE_ENV: "test",
        PORT: "3000",
        DATABASE_URL: serverDb,
        JWT_SECRET: "e2e-test-secret-minimum-16-chars",
        CORS_ORIGIN: "http://localhost:5173",
      },
    },
    {
      command: "npm run dev -w client",
      url: "http://localhost:5173",
      reuseExistingServer: !process.env.CI,
      env: {
        VITE_API_URL: "http://localhost:3000",
      },
    },
  ],
});
