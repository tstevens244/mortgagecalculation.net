import { useEffect, type ComponentType, type MouseEvent, type ReactNode } from "react";
import { Helmet } from "react-helmet-async";
import MortgageCalculator from "@/components/MortgageCalculator";
import USDACalculator from "@/components/USDACalculator";
import SecondMortgageCalculator from "@/components/SecondMortgageCalculator";
import { EMBEDS, EMBED_HEIGHT_MESSAGE, type EmbedInfo } from "@/lib/embeds";
import { SITE_URL } from "@/lib/site";

/** Tell the page that embeds us how tall we are, so embed.js can size the iframe. */
function usePostHeight() {
  useEffect(() => {
    if (window.parent === window) return;
    const send = () =>
      window.parent.postMessage({ type: EMBED_HEIGHT_MESSAGE, height: document.documentElement.scrollHeight }, "*");
    const observer = new ResizeObserver(send);
    observer.observe(document.body);
    send();
    return () => observer.disconnect();
  }, []);
}

/**
 * Links inside the calculator would otherwise load our pages inside the other
 * site's iframe; open them in a new tab instead. In-page anchors still work.
 */
function openLinksInNewTab(e: MouseEvent) {
  const a = (e.target as HTMLElement).closest("a");
  const href = a?.getAttribute("href");
  if (!a || !href || href.startsWith("#") || a.target === "_blank") return;
  e.preventDefault();
  e.stopPropagation();
  window.open(new URL(href, SITE_URL).href, "_blank", "noopener");
}

const EmbedLayout = ({ info, children }: { info: EmbedInfo; children: ReactNode }) => {
  usePostHeight();
  const url = `${SITE_URL}${info.path}`;
  const full = `${SITE_URL}${info.fullPath}`;
  return (
    <>
      <Helmet>
        <title>{`${info.name} | Embed`}</title>
        <meta name="description" content={`${info.name} for your website: ${info.summary}`} />
        <meta name="robots" content="noindex, follow" />
        <link rel="canonical" href={url} />
        <script type="application/ld+json">
          {JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebApplication",
            name: info.name,
            applicationCategory: "FinanceApplication",
            operatingSystem: "Any",
            url: full,
            offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
          })}
        </script>
      </Helmet>
      <main id="main-content" className="bg-background px-3 py-4 sm:px-4" onClickCapture={openLinksInNewTab}>
        <h1 className="sr-only">{info.name}</h1>
        {children}
        <p className="mt-4 text-center text-xs text-muted-foreground">
          Free{" "}
          <a href={full} target="_blank" rel="noopener" className="font-medium text-foreground underline underline-offset-2">
            {info.linkText}
          </a>{" "}
          by MortgageCalculation.net · Estimates only, not a loan offer
        </p>
      </main>
    </>
  );
};

const byKey = (key: EmbedInfo["key"]) => EMBEDS.find((e) => e.key === key)!;

export const embeds: Record<EmbedInfo["key"], ComponentType> = {
  mortgage: () => (
    <EmbedLayout info={byKey("mortgage")}>
      <MortgageCalculator />
    </EmbedLayout>
  ),
  usda: () => (
    <EmbedLayout info={byKey("usda")}>
      <USDACalculator />
    </EmbedLayout>
  ),
  piggyback: () => (
    <EmbedLayout info={byKey("piggyback")}>
      <SecondMortgageCalculator />
    </EmbedLayout>
  ),
};
