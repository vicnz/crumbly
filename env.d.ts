/// <reference types="vite/client" />
/// <reference path="./.react-router/types/+routes.d.ts" />

declare namespace NodeJS {
  interface ProcessEnv {
    readonly APP_URL?: string;
    readonly VERCEL?: string;
    readonly VERCEL_ENV?: "production" | "preview" | "development";
    readonly VERCEL_URL?: string;
    readonly VERCEL_PROJECT_PRODUCTION_URL?: string;
    readonly SUPABASE_URL?: string;
    readonly SUPABASE_PUBLISHABLE_KEY?: string;
  }
}

interface ImportMetaEnv {
  readonly VITE_SUPABASE_URL?: string;
  readonly VITE_SUPABASE_PUBLISHABLE_KEY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
