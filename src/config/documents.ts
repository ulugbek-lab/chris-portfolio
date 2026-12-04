import type { Locale } from "@/i18n/config";

export type DocumentType = "resume" | "portfolio";
export interface PortfolioDocument {
  url: string | null;
  filename: string;
}

// The user-supplied documents are intentionally shared by both locales.
const sharedResume: PortfolioDocument = {
  url: "/documents/resume-ko.pdf",
  filename: "Ulugbek_Toshtemirov_Resume.pdf",
};
const sharedPortfolio: PortfolioDocument = {
  url: "/documents/portfolio.pdf",
  filename: "Ulugbek_Toshtemirov_Portfolio.pdf",
};

// Set a URL only after the original PDF has been placed in public/documents/.
// null keeps every corresponding action safely disabled.
export const documents: Record<
  Locale,
  Record<DocumentType, PortfolioDocument>
> = {
  en: {
    resume: sharedResume,
    portfolio: sharedPortfolio,
  },
  ko: {
    resume: sharedResume,
    portfolio: sharedPortfolio,
  },
};
