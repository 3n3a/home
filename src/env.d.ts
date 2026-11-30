/// <reference path="../.astro/types.d.ts" />
/// <reference types="astro/client" />

interface ImportMetaEnv {
    readonly API_URL: string;
    readonly API_USERNAME: string;
    readonly API_PASSWORD: string;
    readonly PB_BUILD_TOKEN?: string;
    readonly ENVIRONMENT: string;
}

interface ImportMeta {
    readonly env: ImportMetaEnv;
}