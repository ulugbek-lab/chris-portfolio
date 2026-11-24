import en from "../../messages/en.json";
import ko from "../../messages/ko.json";
import type { Locale } from "./config";
export type Messages = typeof en;
// The assignment enforces complete, matching translation structures.
const dictionaries: Record<Locale, Messages> = { en, ko };
export function getMessages(locale: Locale): Messages {
  return dictionaries[locale] ?? en;
}
