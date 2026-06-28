/// <reference types="vite/client" />

interface ImportMetaEnv {
  /** Base URL for the API. Empty in dev (Vite proxies `/api`). */
  readonly VITE_API_BASE_URL?: string;
  /** Google Analytics measurement id. Tracking is disabled when unset. */
  readonly VITE_GA_ID?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
