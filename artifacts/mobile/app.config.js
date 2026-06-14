/**
 * app.config.js — Expo dynamic config
 *
 * Extends app.json with runtime environment variables so values like the
 * expo-router origin can be set differently per deployment target
 * (Replit vs Render vs custom domain) without editing the static JSON.
 *
 * app.json is still the source of truth for everything else; this file
 * only overrides what needs an env-var substitution.
 */

module.exports = ({ config }) => ({
  ...config,

  plugins: [
    [
      "expo-router",
      {
        // Set EXPO_PUBLIC_ORIGIN in Render dashboard to your service URL,
        // e.g. https://prime-returns.onrender.com
        // Falls back to the Replit dev domain if present, then a generic placeholder.
        origin:
          process.env.EXPO_PUBLIC_ORIGIN ||
          (process.env.REPLIT_DEV_DOMAIN
            ? `https://${process.env.REPLIT_DEV_DOMAIN}`
            : "https://prime-returns.onrender.com"),
      },
    ],
    "expo-font",
    "expo-web-browser",
    [
      "expo-notifications",
      {
        icon: "./assets/images/icon.png",
        color: "#FFD700",
      },
    ],
  ],
});
