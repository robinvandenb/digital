interface ImportMetaEnv {
  readonly PUBLIC_WAITLIST_ENDPOINT?: string;
  readonly PUBLIC_SURVEY_ENDPOINT?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
