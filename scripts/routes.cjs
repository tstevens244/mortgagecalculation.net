// Single list of public routes, shared by the prerender, sitemap and SEO check scripts.
// Keep in sync with the <Route> list in src/App.tsx.
//
// path:    URL path without the trailing slash (the site serves "/path/").
// sources: files whose last git commit date becomes the sitemap <lastmod>.
// indexed: false keeps the page out of the sitemap (the page itself sets noindex).
// One page per state, from the data files in src/data/states/ (file name = URL slug).
const fs = require("fs");
const path = require("path");
const stateRoutes = fs
  .readdirSync(path.join(__dirname, "..", "src", "data", "states"))
  .filter((f) => f.endsWith(".json"))
  .sort()
  .map((f) => {
    const slug = f.replace(/\.json$/, "");
    return {
      path: `/${slug}-mortgage-calculator`,
      sources: ["src/pages/StateMortgage.tsx", "src/lib/states.ts", `src/data/states/${f}`],
    };
  });

// "Mortgage payment on a $300K house" pages. Keep in sync with PAGE_PRICES in src/lib/pricePayment.ts.
const PRICE_SLUGS = ["200k", "250k", "300k", "350k", "400k", "450k", "500k", "600k", "750k", "1-million"];
const priceRoutes = PRICE_SLUGS.map((s) => ({
  path: `/mortgage-payment-on-${s}-house`,
  sources: ["src/pages/PricePayment.tsx", "src/lib/pricePayment.ts"],
}));

// Calculators for other sites to embed in an iframe. noindex: the widget page is the one to rank.
const EMBED_SOURCES = ["src/pages/Embed.tsx"];

const routes = [
  { path: "/", sources: ["src/pages/Index.tsx", "src/components/MortgageCalculator.tsx"] },
  { path: "/conventional-mortgage-calculator", sources: ["src/pages/Conventional.tsx", "src/components/MortgageCalculator.tsx"] },
  { path: "/fha-loan-calculator", sources: ["src/pages/FHA.tsx", "src/components/FHACalculator.tsx"] },
  { path: "/usda-loan-calculator", sources: ["src/pages/USDA.tsx", "src/components/USDACalculator.tsx"] },
  { path: "/closing-cost-calculator", sources: ["src/pages/ClosingCosts.tsx", "src/components/ClosingCostCalculator.tsx", "src/lib/closingCosts.ts"] },
  { path: "/fha-mip-calculator", sources: ["src/pages/fees/FhaMip.tsx", "src/components/fees/FhaMipCalculator.tsx", "src/lib/feeMath.ts"] },
  { path: "/va-funding-fee-calculator", sources: ["src/pages/fees/VaFundingFee.tsx", "src/components/fees/VaFeeCalculator.tsx", "src/lib/feeMath.ts"] },
  { path: "/usda-funding-fee-calculator", sources: ["src/pages/fees/UsdaFundingFee.tsx", "src/components/fees/UsdaFeeCalculator.tsx", "src/lib/feeMath.ts"] },
  { path: "/va-loan-calculator", sources: ["src/pages/VA.tsx", "src/components/VACalculator.tsx"] },
  { path: "/jumbo-loan-calculator", sources: ["src/pages/Jumbo.tsx", "src/components/JumboCalculator.tsx"] },
  { path: "/adjustable-rate-mortgage-calculator", sources: ["src/pages/ARM.tsx", "src/components/ARMCalculator.tsx"] },
  { path: "/second-mortgage-calculator", sources: ["src/pages/SecondMortgage.tsx", "src/components/SecondMortgageCalculator.tsx"] },
  { path: "/heloc-calculator", sources: ["src/pages/Heloc.tsx", "src/components/HelocCalculator.tsx"] },
  { path: "/heloc-debt-consolidation-calculator", sources: ["src/pages/HelocDebtConsolidation.tsx", "src/components/HelocDebtConsolidationCalculator.tsx"] },
  { path: "/refinance-calculator", sources: ["src/pages/Refinance.tsx", "src/components/RefinanceCalculator.tsx"] },
  { path: "/cash-out-refinance-calculator", sources: ["src/pages/CashOutRefi.tsx", "src/components/CashOutRefiCalculator.tsx"] },
  { path: "/house-affordability", sources: ["src/pages/Affordability.tsx", "src/components/AffordabilityCalculator.tsx"] },
  { path: "/mortgage-qualification-calculator", sources: ["src/pages/Qualification.tsx", "src/components/QualificationCalculator.tsx"] },
  { path: "/rent-or-buy", sources: ["src/pages/RentOrBuy.tsx", "src/components/RentOrBuyCalculator.tsx"] },
  { path: "/extra-mortgage-payments-calculator", sources: ["src/pages/ExtraPayments.tsx", "src/components/ExtraPaymentsCalculator.tsx"] },
  { path: "/bi-weekly-mortgage-payments-calculator", sources: ["src/pages/BiWeeklyPayments.tsx", "src/components/BiWeeklyCalculator.tsx"] },
  { path: "/home-buying-calculators", sources: ["src/pages/Hubs.tsx", "src/components/CategoryHub.tsx", "src/lib/calculators.ts"] },
  { path: "/mortgage-loan-types", sources: ["src/pages/Hubs.tsx", "src/components/CategoryHub.tsx", "src/lib/calculators.ts"] },
  { path: "/refinance-and-home-equity-calculators", sources: ["src/pages/Hubs.tsx", "src/components/CategoryHub.tsx", "src/lib/calculators.ts"] },
  { path: "/pay-off-mortgage-early", sources: ["src/pages/Hubs.tsx", "src/components/CategoryHub.tsx", "src/lib/calculators.ts"] },
  { path: "/compare-mortgage-options", sources: ["src/pages/Hubs.tsx", "src/components/CategoryHub.tsx", "src/lib/calculators.ts"] },
  { path: "/15-vs-30-year-mortgage-calculator", sources: ["src/pages/compare/TermComparison.tsx", "src/components/compare/TermComparisonCalculator.tsx", "src/lib/compareMath.ts"] },
  { path: "/fha-vs-conventional-calculator", sources: ["src/pages/compare/FhaVsConventional.tsx", "src/components/compare/FhaVsConventionalCalculator.tsx", "src/lib/compareMath.ts"] },
  { path: "/mortgage-points-calculator", sources: ["src/pages/compare/Points.tsx", "src/components/compare/PointsCalculator.tsx", "src/lib/compareMath.ts"] },
  { path: "/mortgage-comparison-calculator", sources: ["src/pages/compare/LoanOffers.tsx", "src/components/compare/LoanOffersCalculator.tsx", "src/lib/compareMath.ts"] },
  { path: "/mortgage-calculator-by-state", sources: ["src/pages/StatesIndex.tsx", "src/lib/states.ts"] },
  ...stateRoutes,
  ...priceRoutes,
  { path: "/mortgage-calculator-widget", sources: ["src/pages/Widget.tsx", "src/pages/Embed.tsx"] },
  { path: "/embed/mortgage-calculator", sources: EMBED_SOURCES, indexed: false },
  { path: "/embed/usda-loan-calculator", sources: EMBED_SOURCES, indexed: false },
  { path: "/embed/piggyback-loan-calculator", sources: EMBED_SOURCES, indexed: false },
  { path: "/guides", sources: ["src/pages/GuidesIndex.tsx", "src/lib/guides.ts"] },
  { path: "/guides/how-much-house-can-i-afford-by-salary", sources: ["src/pages/guides/AffordBySalary.tsx", "src/components/GuidePage.tsx"] },
  { path: "/guides/mortgage-payment-by-home-price", sources: ["src/pages/guides/PaymentByPrice.tsx", "src/components/GuidePage.tsx"] },
  { path: "/guides/how-to-get-rid-of-pmi", sources: ["src/pages/guides/RemovePmi.tsx", "src/components/GuidePage.tsx"] },
  { path: "/guides/debt-to-income-ratio-for-mortgage", sources: ["src/pages/guides/DebtToIncome.tsx", "src/components/GuidePage.tsx"] },
  { path: "/guides/how-mortgage-amortization-works", sources: ["src/pages/guides/Amortization.tsx", "src/components/GuidePage.tsx"] },
  { path: "/guides/usda-loan-requirements-and-limits", sources: ["src/pages/guides/UsdaRequirements.tsx", "src/components/GuidePage.tsx", "src/lib/loanLimits.ts"] },
  { path: "/guides/how-adjustable-rate-mortgages-work", sources: ["src/pages/guides/ArmExplained.tsx", "src/components/GuidePage.tsx", "src/lib/loanLimits.ts"] },
  { path: "/guides/piggyback-loan-vs-pmi", sources: ["src/pages/guides/PiggybackVsPmi.tsx", "src/components/GuidePage.tsx", "src/lib/loanLimits.ts"] },
  { path: "/guides/how-much-equity-to-refinance", sources: ["src/pages/guides/RefinanceEquity.tsx", "src/components/GuidePage.tsx", "src/lib/loanLimits.ts"] },
  { path: "/guides/fha-mortgage-insurance-mip", sources: ["src/pages/guides/FhaMip.tsx", "src/components/GuidePage.tsx", "src/lib/loanLimits.ts"] },
  { path: "/guides/jumbo-loan-requirements", sources: ["src/pages/guides/JumboRequirements.tsx", "src/components/GuidePage.tsx", "src/lib/loanLimits.ts"] },
  { path: "/guides/is-refinancing-worth-it", sources: ["src/pages/guides/RefinanceWorthIt.tsx", "src/components/GuidePage.tsx", "src/lib/loanLimits.ts"] },
  { path: "/guides/va-funding-fee", sources: ["src/pages/guides/VaFundingFee.tsx", "src/components/GuidePage.tsx", "src/lib/loanLimits.ts"] },
  { path: "/about", sources: ["src/pages/About.tsx"] },
  { path: "/methodology", sources: ["src/pages/Methodology.tsx", "src/lib/loanLimits.ts"] },
  { path: "/privacy-policy", sources: ["src/pages/Privacy.tsx"] },
  { path: "/terms-of-use", sources: ["src/pages/Terms.tsx"] },
  { path: "/mortgage-assistant", sources: ["src/pages/AI.tsx"], indexed: false },
];

module.exports = { routes, SITE: "https://mortgagecalculation.net" };
