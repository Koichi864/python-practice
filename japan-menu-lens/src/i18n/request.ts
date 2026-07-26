import { getRequestConfig } from "next-intl/server";
import { routing } from "./routing";

import en from "../../messages/en.json";
import ja from "../../messages/ja.json";
import es from "../../messages/es.json";
import zhCN from "../../messages/zh-CN.json";
import ko from "../../messages/ko.json";

const messageMap: Record<string, unknown> = { en, ja, es, "zh-CN": zhCN, ko };

export default getRequestConfig(async ({ requestLocale }) => {
  let locale = await requestLocale;
  if (!locale || !routing.locales.includes(locale as never)) {
    locale = routing.defaultLocale;
  }
  return {
    locale,
    messages: messageMap[locale] as Record<string, unknown>,
  };
});
