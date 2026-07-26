import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["en", "ja", "es", "zh-CN", "ko"],
  defaultLocale: "en",
});

export type AppLocale = (typeof routing.locales)[number];
