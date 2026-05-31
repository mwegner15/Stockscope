import Constants from "expo-constants";

// In dev, point at your local Next.js dev server.
// In prod, set EXPO_PUBLIC_API_BASE in your environment.
export const API_BASE =
  process.env.EXPO_PUBLIC_API_BASE ??
  Constants.expoConfig?.extra?.apiBase ??
  "http://localhost:3000";
