import { SITE_URL } from "./site";

/** Calculators other sites can embed. The embed pages are noindex; /mortgage-calculator-widget/ explains them. */
export interface EmbedInfo {
  key: "mortgage" | "usda" | "piggyback";
  name: string;
  /** The embed page, with trailing slash. */
  path: string;
  /** The full calculator page the attribution links to. */
  fullPath: string;
  /** Anchor text of the attribution link under the iframe. */
  linkText: string;
  /** Starting iframe height, px, before embed.js resizes it. */
  height: number;
  summary: string;
}

export const EMBEDS: EmbedInfo[] = [
  {
    key: "usda",
    name: "USDA Loan Calculator",
    path: "/embed/usda-loan-calculator/",
    fullPath: "/usda-loan-calculator/",
    linkText: "USDA loan calculator",
    height: 1850,
    summary: "0% down payment with the 1% upfront and 0.35% annual guarantee fees, taxes and insurance.",
  },
  {
    key: "piggyback",
    name: "Piggyback Loan Calculator (80/10/10)",
    path: "/embed/piggyback-loan-calculator/",
    fullPath: "/second-mortgage-calculator/",
    linkText: "piggyback loan calculator",
    height: 2300,
    summary: "80/10/10, 80/15/5 or 80/20 second mortgage compared with paying PMI.",
  },
  {
    key: "mortgage",
    name: "Mortgage Calculator",
    path: "/embed/mortgage-calculator/",
    fullPath: "/",
    linkText: "mortgage calculator",
    height: 2400,
    summary: "Monthly payment with property tax, insurance, PMI and HOA dues.",
  },
];

export const WIDGET_PATH = "/mortgage-calculator-widget/";
/** postMessage type the embed pages send with their height. */
export const EMBED_HEIGHT_MESSAGE = "mc-embed:height";

/** The HTML a site owner pastes: the iframe, a plain link back, and the optional auto-height script. */
export function embedCode(e: EmbedInfo, autoHeight = true): string {
  const lines = [
    `<iframe src="${SITE_URL}${e.path}" title="${e.name}" width="100%" height="${e.height}" style="border:0;width:100%;max-width:960px" loading="lazy"></iframe>`,
    `<p style="font-size:13px">Free <a href="${SITE_URL}${e.fullPath}">${e.linkText}</a> by MortgageCalculation.net</p>`,
  ];
  if (autoHeight) lines.push(`<script src="${SITE_URL}/embed.js" async></script>`);
  return lines.join("\n");
}
