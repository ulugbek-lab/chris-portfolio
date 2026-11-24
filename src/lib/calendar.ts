import { cacheLife } from "next/cache";
import { identity } from "@/config/portfolio";

export async function portfolioCalendar() {
  "use cache";
  cacheLife("hours");
  const parts = new Intl.DateTimeFormat("en-CA", {
    year: "numeric",
    month: "2-digit",
    timeZone: identity.timezone,
  }).formatToParts(new Date());
  const year = parts.find((part) => part.type === "year")!.value;
  const month = parts.find((part) => part.type === "month")!.value;
  return { year: Number(year), currentMonth: `${year}-${month}` };
}
