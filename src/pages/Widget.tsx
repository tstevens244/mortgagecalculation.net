import { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Check, Copy } from "lucide-react";
import InfoPage from "@/components/InfoPage";
import { Button } from "@/components/ui/button";
import { EMBEDS, EMBED_HEIGHT_MESSAGE, WIDGET_PATH, embedCode } from "@/lib/embeds";
import { cn } from "@/lib/utils";
import { LIMITS_YEAR } from "@/lib/loanLimits";

const UPDATED = "2026-12-03";

const Widget = () => {
  const [key, setKey] = useState(EMBEDS[0].key);
  const [copied, setCopied] = useState(false);
  const info = EMBEDS.find((e) => e.key === key)!;
  const code = embedCode(info);
  const frame = useRef<HTMLIFrameElement>(null);

  // Size the preview like embed.js does on other sites (embed.js only trusts the live domain).
  useEffect(() => {
    const onMessage = (e: MessageEvent) => {
      if (e.origin !== window.location.origin || e.data?.type !== EMBED_HEIGHT_MESSAGE) return;
      if (frame.current && e.source === frame.current.contentWindow) frame.current.style.height = `${Math.ceil(e.data.height)}px`;
    };
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, []);

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard blocked: the code is selectable in the box.
    }
  };

  return (
    <InfoPage
      path={WIDGET_PATH}
      title="Free Mortgage Calculator Widget for Your Website (Embed Code)"
      description="Add a free USDA, piggyback (80/10/10) or mortgage payment calculator to your website. Copy one line of embed code: no sign-up, no ads, no tracking, updated with current loan limits."
      heading="Free Mortgage Calculator Widget for Your Website"
      updated={UPDATED}
      breadcrumbName="Calculator Widget"
    >
      <p>
        Put one of our calculators on your site for free. It's built for loan officers, real estate agents, housing
        counselors, credit unions and local news sites. Paste the code and your visitors get the same calculator as on
        this site, with this year's loan limits and fees and this week's average rates. There's no sign-up, no ads and no
        tracking.
      </p>

      <h2>1. Pick a calculator</h2>
      <div role="radiogroup" aria-label="Calculator to embed" className="not-prose grid gap-3 sm:grid-cols-3">
        {EMBEDS.map((e) => (
          <button
            key={e.key}
            type="button"
            role="radio"
            aria-checked={e.key === key}
            onClick={() => setKey(e.key)}
            className={cn(
              "rounded-xl border p-3 text-left text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
              e.key === key ? "border-primary bg-primary/5" : "border-border bg-card hover:border-primary/40",
            )}
          >
            <span className="block font-semibold text-foreground">{e.name}</span>
            <span className="mt-1 block text-xs text-muted-foreground">{e.summary}</span>
          </button>
        ))}
      </div>

      <h2>2. Copy the code</h2>
      <p>
        Paste it where the calculator should appear. In WordPress, use a <em>Custom HTML</em> block; in Squarespace, a{" "}
        <em>Code</em> block; in Wix, <em>Embed HTML</em>; in Webflow, an <em>Embed</em> element.
      </p>
      <div className="not-prose relative">
        <textarea
          readOnly
          value={code}
          rows={5}
          aria-label={`Embed code for the ${info.name}`}
          onFocus={(e) => e.currentTarget.select()}
          className="w-full resize-none rounded-xl border border-border bg-muted/40 p-3 pr-24 font-mono text-xs leading-relaxed text-foreground"
        />
        <Button type="button" size="sm" onClick={copy} className="absolute right-2 top-2 gap-1.5">
          {copied ? <Check className="h-4 w-4" aria-hidden="true" /> : <Copy className="h-4 w-4" aria-hidden="true" />}
          {copied ? "Copied" : "Copy"}
        </Button>
      </div>
      <p className="text-sm text-muted-foreground">
        The script line is optional: it resizes the calculator to fit, so there's no inner scroll bar. If your site
        doesn't allow scripts, leave it out and the calculator still works at a fixed height. Please keep the credit
        line under the calculator; it's what keeps the calculator free.
      </p>

      <h2>3. Preview</h2>
      <div className="not-prose overflow-hidden rounded-xl border border-border">
        <iframe
          key={info.key}
          ref={frame}
          src={info.path}
          title={`${info.name} preview`}
          className="block w-full"
          style={{ height: info.height, border: 0 }}
          loading="lazy"
        />
      </div>

      <h2>What your visitors get</h2>
      <ul>
        <li>The full calculator, the same one as on this site, with the payment breakdown and charts.</li>
        <li>
          Current figures: {LIMITS_YEAR} loan limits and program fees, and this week's average rates,
          updated automatically. You never need to change the code.
        </li>
        <li>Starting values for the visitor's state: typical home price, property tax and insurance.</li>
        <li>No ads, no analytics and no tracking cookies. Calculations run in the visitor's browser.</li>
        <li>Works on phones, tablets and desktops.</li>
      </ul>

      <h2>Questions</h2>
      <h3>Is it really free?</h3>
      <p>
        Yes, for any website, including commercial ones. We only ask that you keep the credit link under the
        calculator.
      </p>
      <h3>Can I change the colors or default numbers?</h3>
      <p>
        Not yet. If you need a version that matches your site or starts with your own figures, get in touch through the{" "}
        <Link to="/about/">About page</Link>.
      </p>
      <h3>Where do the numbers come from?</h3>
      <p>
        From HUD, the VA, USDA, the FHFA and Freddie Mac. <Link to="/methodology/">How we calculate</Link> lists every
        formula and source.
      </p>
    </InfoPage>
  );
};

export default Widget;
