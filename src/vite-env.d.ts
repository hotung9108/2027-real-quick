/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_RECEIVER_NAME?: string;
  readonly VITE_SENDER_NAME?: string;
  readonly VITE_PASSCODE?: string;
  readonly VITE_PASSCODE_HINT?: string;
  readonly VITE_TARGET_YEAR?: string;
  readonly VITE_TARGET_DATE_ISO?: string;
  readonly VITE_HERO_SUBTITLE?: string;
  readonly VITE_LETTER_TITLE?: string;
  readonly VITE_LETTER_CLOSING?: string;
  readonly VITE_BGM_URL?: string;
  readonly VITE_FORMSPREE_ENDPOINT?: string;
  readonly VITE_EMAILJS_SERVICE_ID?: string;
  readonly VITE_EMAILJS_TEMPLATE_ID?: string;
  readonly VITE_EMAILJS_PUBLIC_KEY?: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
