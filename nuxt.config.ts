import tailwindcss from "@tailwindcss/vite";

export default defineNuxtConfig({
  future: {
    compatibilityVersion: 4,
  },
  compatibilityDate: "2026-03-01",
  devtools: { enabled: true },
  css: ["~/assets/css/main.css"],

  modules: [
    "@nuxt/ui",
    "@nuxthub/core",
    "@vueuse/nuxt",
    "@nuxtjs/better-auth",
    "@nuxt/test-utils/module",
  ],

  vite: {
    plugins: [tailwindcss()],
    optimizeDeps: {
      include: ["better-auth/client/plugins"],
    },
  },

  runtimeConfig: {
    resend: {
      apiKey: "",
      fromEmail: "",
    },
    public: {
      siteUrl: "",
    },
  },

  hub: {
    blob:
      process.env.BLOB_DRIVER === "cloudflare-r2"
        ? {
            driver: "cloudflare-r2",
            bucketName: process.env.BLOB_BUCKET_NAME,
            binding: process.env.BLOB_BINDING || "BLOB",
          }
        : { driver: "fs", dir: process.env.BLOB_DIR || ".data/uploads" },
    db: {
      dialect: "postgresql",
      driver: process.env.DATABASE_DRIVER as any,
      casing: "snake_case",
    },
  },

  auth: {
    schema: {
      casing: "snake_case",
    },
    redirects: {
      login: "/auth/login",
      guest: "/",
      authenticated: "/",
      logout: "/auth/login",
    },
  },

  routeRules: {
    "/admin/**": { auth: { user: { role: "admin" } } },
    "/profile/**": { auth: "user" },
    "/profile/settings": { redirect: "/profile?settings=open" },
    "/meal-plans/**": { auth: "user" },
    "/shopping-lists/**": { auth: "user" },
    "/auth/**": { auth: "guest" },
  },

  nitro: {
    alias: {
      "@react-email/render": "unenv/mock/empty",
    },
    experimental: {
      tasks: true,
    },
  },
});
