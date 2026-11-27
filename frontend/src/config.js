// Keep MAX_TODOS in sync with backend/src/config/limits.js
export const MAX_TODOS = 100;

// Shown on the login screen. Must match DEMO_EMAIL / DEMO_PASSWORD used by `npm run seed`.
export const DEMO_ACCOUNT = {
  email: import.meta.env.VITE_DEMO_EMAIL || "demo@example.com",
  password: import.meta.env.VITE_DEMO_PASSWORD || "Demo@1234",
};
