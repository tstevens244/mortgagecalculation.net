import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import TrustLine from "@/components/TrustLine";
import GuideContents from "@/components/GuideContents";
import RelatedCalculators from "@/components/RelatedCalculators";
import Breadcrumbs from "@/components/Breadcrumbs";
import EmbedPromo from "@/components/EmbedPromo";
import SecondMortgageCalculator from "@/components/SecondMortgageCalculator";
import { calculatorBreadcrumbSchema } from "@/lib/calculators";
import { formatCurrency } from "@/lib/formatters";
import { monthlyPayment } from "@/lib/mortgageMath";
import FaqSection, { faqsFromSchema } from "@/components/FaqList";

// Example table: payments for each piggyback structure vs. one loan with PMI.
const EX_PRICE = 400_000;
const structures = [
  { label: "80/10/10", downPct: 10 },
  { label: "80/15/5", downPct: 5 },
  { label: "80/20", downPct: 0 },
].map(({ label, downPct }) => {
  const down = (EX_PRICE * downPct) / 100;
  const second = EX_PRICE * 0.2 - down;
  const piggyback = monthlyPayment(EX_PRICE * 0.8, 6, 360) + monthlyPayment(second, 8, 180);
  const single = EX_PRICE - down;
  const withPmi = downPct >= 3 ? monthlyPayment(single, 6, 360) + (single * 0.005) / 12 : 0;
  return { label, down, second, piggyback, withPmi };
});

const SecondMortgage = () => {
  const canonicalUrl = "https://mortgagecalculation.net/second-mortgage-calculator/";

  const breadcrumbSchema = calculatorBreadcrumbSchema("/second-mortgage-calculator/");

  const faqSchema = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    mainEntity: [
      {
        "@type": "Question",
        name: "What is a piggyback loan or second mortgage?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "A piggyback loan, also known as an 80/10/10 or 80/20 loan, involves taking out two mortgages simultaneously to avoid PMI. The first mortgage covers 80% of the home's value, a second mortgage covers 10-20%, and your down payment covers the remainder. This keeps the first mortgage at 80% LTV, eliminating the PMI requirement.",
        },
      },
      {
        "@type": "Question",
        name: "Is it better to pay PMI or get a second mortgage?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "It depends on several factors: your PMI rate vs second mortgage rate, how long you'll keep the loan, your down payment amount, and whether you plan to refinance. Generally, a second mortgage makes sense when: PMI rates are high in your area, you can get a competitive second mortgage rate, and you plan to stay long enough to recoup higher closing costs.",
        },
      },
      {
        "@type": "Question",
        name: "What are common piggyback loan structures?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "The most common structures are: 80/10/10 (80% first mortgage, 10% second mortgage, 10% down payment), 80/15/5 (80% first, 15% second, 5% down), and 80/20/0 (80% first, 20% second, no down payment—rare). The first number always keeps the primary mortgage at 80% to avoid PMI.",
        },
      },
      {
        "@type": "Question",
        name: "What are the risks of a second mortgage?",
        acceptedAnswer: {
          "@type": "Answer",
          text: "Risks include: higher combined interest expense if rates are unfavorable, two separate payments to manage, second mortgage typically has higher rates than first, may have variable rate that can increase, and second mortgage is subordinate (paid second in foreclosure). Always compare total costs over your expected ownership period.",
        },
      },
    ],
  };

  const webAppSchema = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "Piggyback Loan Calculator",
    applicationCategory: "FinanceApplication",
    description:
      "Free piggyback loan calculator to compare an 80/10/10, 80/15/5 or 80/20 second mortgage with paying PMI.",
    operatingSystem: "Any",
    url: canonicalUrl,
    featureList: [
      "Compare PMI vs second mortgage costs",
      "80/10/10, 80/15/5 and 80/20 loan structures",
      "Calculate total interest over loan term",
      "Include closing costs comparison",
      "Monthly payment breakdown",
      "Break-even analysis",
    ],
    offers: {
      "@type": "Offer",
      price: "0",
      priceCurrency: "USD",
    },
  };

  return (
    <>
      <Helmet>
        <title>Piggyback Loan Calculator: 80/10/10 Second Mortgage vs. PMI</title>
        <meta
          name="description"
          content="Free piggyback loan calculator for 80/10/10, 80/15/5 and 80/20 mortgages. Compare a piggyback second mortgage with paying PMI: monthly payment, total cost and which saves more."
        />
        <meta name="robots" content="index, follow" />
        <link rel="canonical" href={canonicalUrl} />
        <meta property="og:title" content="Piggyback Loan Calculator: 80/10/10 Second Mortgage vs. PMI" />
        <meta
          property="og:description"
          content="Should you pay PMI or use an 80/10/10 piggyback loan? Compare payments and total cost for your home purchase."
        />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={canonicalUrl} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Piggyback Second Mortgage Calculator (80/10/10)" />
        <meta
          name="twitter:description"
          content="Compare an 80/10/10 or 80/15/5 piggyback loan with paying PMI."
        />
        <script type="application/ld+json">{JSON.stringify(breadcrumbSchema)}</script>
        <script type="application/ld+json">{JSON.stringify(faqSchema)}</script>
        <script type="application/ld+json">{JSON.stringify(webAppSchema)}</script>
      </Helmet>

      <div className="min-h-screen flex flex-col">
        <Header />

        <main id="main-content" className="flex-1 container py-8 sm:py-12">
          <article>
            <header className="page-header">
              <Breadcrumbs />
              <h1 className="text-3xl sm:text-4xl lg:text-5xl font-display font-bold text-foreground mb-4">
                Piggyback Loan Calculator: 80/10/10 Second Mortgage vs. PMI
              </h1>
              <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
                Compare an 80/10/10, 80/15/5 or 80/20 piggyback second mortgage with putting less than 20% down and
                paying PMI. See which costs less each month and over the life of the loan.
              </p>
              <TrustLine />
            </header>

            <SecondMortgageCalculator />
            <EmbedPromo name="piggyback loan calculator" />


            <RelatedCalculators />

            <GuideContents />
            {/* Comprehensive Guide Section */}
            <section className="page-section guide">
              <h2 className="text-2xl font-display font-semibold mb-4">Piggyback Loan Guide: 80/10/10, 80/15/5 and 80/20</h2>
              <p className="text-muted-foreground leading-relaxed">
                When you can't make a 20% down payment, you face a choice: pay Private Mortgage Insurance (PMI) 
                or use a second mortgage to avoid it. According to the{" "}
                <a href="https://www.consumerfinance.gov/ask-cfpb/what-is-private-mortgage-insurance-en-122/" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                  Consumer Financial Protection Bureau (CFPB)
                </a>, PMI typically costs 0.5% to 1.5% of your loan amount annually. But is it cheaper than 
                a second mortgage? This calculator helps you decide.
              </p>

              {/* How Piggyback Loans Work */}
              <h3 className="text-xl font-display font-semibold mt-8 mb-3">How Piggyback Loans Work</h3>
              <p className="text-muted-foreground leading-relaxed">
                A piggyback loan uses two mortgages to finance your home purchase while keeping the primary 
                mortgage at 80% loan-to-value (LTV), which eliminates the need for PMI:
              </p>
              <div className="overflow-x-auto mt-4 not-prose">
                <table className="w-full text-sm border-collapse calculator-card tabular-nums">
                  <caption className="sr-only">Piggyback loan structures on a $400,000 home</caption>
                  <thead>
                    <tr className="border-b border-border">
                      <th className="p-3 text-left font-semibold">Structure</th>
                      <th className="p-3 text-right font-semibold">Down</th>
                      <th className="p-3 text-right font-semibold">First + second</th>
                      <th className="p-3 text-right font-semibold">Piggyback payment</th>
                      <th className="p-3 text-right font-semibold">One loan with PMI</th>
                    </tr>
                  </thead>
                  <tbody className="text-muted-foreground">
                    {structures.map((r) => (
                      <tr key={r.label} className="border-b border-border last:border-0">
                        <th scope="row" className="p-3 text-left font-semibold text-foreground">{r.label}</th>
                        <td className="p-3 text-right">{formatCurrency(r.down)}</td>
                        <td className="p-3 text-right">
                          {formatCurrency(EX_PRICE * 0.8)} + {formatCurrency(r.second)}
                        </td>
                        <td className="p-3 text-right font-medium text-foreground">{formatCurrency(r.piggyback)}/mo</td>
                        <td className="p-3 text-right">{r.withPmi ? `${formatCurrency(r.withPmi)}/mo` : "Not available"}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="text-sm text-muted-foreground mt-2">
                $400,000 home. First mortgage 6% for 30 years, second mortgage 8% for 15 years; single loan 6% for 30
                years plus PMI at 0.5% a year. Principal, interest and PMI only. Conventional loans need at least 3%
                down, so there's no single-loan option at 0% down. The calculator above also counts closing costs,
                points and how long PMI lasts.
              </p>
              <p className="text-muted-foreground leading-relaxed">
                Looking for a second mortgage on a home you already own? That's a home equity loan or line of credit;
                use the{" "}
                <Link to="/heloc-calculator/" className="text-primary hover:underline">
                  HELOC calculator
                </Link>{" "}
                or the{" "}
                <Link to="/cash-out-refinance-calculator/" className="text-primary hover:underline">
                  cash-out refinance calculator
                </Link>
                .
              </p>

              {/* PMI vs Second Mortgage */}
              <h3 className="text-xl font-display font-semibold mt-8 mb-3">PMI vs. Second Mortgage: Comparison</h3>
              <div className="overflow-x-auto mt-4">
                <table className="min-w-full text-sm border border-border rounded-lg overflow-hidden">
                  <thead className="bg-muted">
                    <tr>
                      <th className="px-4 py-2 text-left font-semibold">Feature</th>
                      <th className="px-4 py-2 text-left font-semibold">PMI</th>
                      <th className="px-4 py-2 text-left font-semibold">Second Mortgage</th>
                    </tr>
                  </thead>
                  <tbody className="text-muted-foreground">
                    <tr className="border-t border-border">
                      <td className="px-4 py-2 font-medium">Monthly cost</td>
                      <td className="px-4 py-2">0.5-1.5% of loan/year</td>
                      <td className="px-4 py-2">Based on loan amount & rate</td>
                    </tr>
                    <tr className="border-t border-border">
                      <td className="px-4 py-2 font-medium">Tax deductible</td>
                      <td className="px-4 py-2">Sometimes (income limits)</td>
                      <td className="px-4 py-2">Yes (mortgage interest)</td>
                    </tr>
                    <tr className="border-t border-border">
                      <td className="px-4 py-2 font-medium">Cancellation</td>
                      <td className="px-4 py-2">At 78-80% LTV</td>
                      <td className="px-4 py-2">When paid off or refinanced</td>
                    </tr>
                    <tr className="border-t border-border">
                      <td className="px-4 py-2 font-medium">Equity building</td>
                      <td className="px-4 py-2">No</td>
                      <td className="px-4 py-2">Yes (paying principal)</td>
                    </tr>
                    <tr className="border-t border-border">
                      <td className="px-4 py-2 font-medium">Closing costs</td>
                      <td className="px-4 py-2">None additional</td>
                      <td className="px-4 py-2">Additional loan costs</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              {/* Pros and Cons */}
              <h3 className="text-xl font-display font-semibold mt-8 mb-3">Second Mortgage: Pros and Cons</h3>
              <div className="grid md:grid-cols-2 gap-6 mt-4">
                <div className="bg-green-50 dark:bg-green-950/30 p-4 rounded-lg">
                  <h4 className="font-semibold text-green-800 dark:text-green-200 mb-2">✓ Advantages</h4>
                  <ul className="text-sm text-green-700 dark:text-green-300 space-y-1">
                    <li>Avoid PMI entirely</li>
                    <li>Interest is typically tax deductible</li>
                    <li>Building equity with each payment</li>
                    <li>May have lower total monthly cost</li>
                    <li>Can pay off second mortgage independently</li>
                    <li>First mortgage may have better rate at 80% LTV</li>
                  </ul>
                </div>
                <div className="bg-red-50 dark:bg-red-950/30 p-4 rounded-lg">
                  <h4 className="font-semibold text-red-800 dark:text-red-200 mb-2">✗ Disadvantages</h4>
                  <ul className="text-sm text-red-700 dark:text-red-300 space-y-1">
                    <li>Higher combined interest rate than first mortgage</li>
                    <li>Two payments to manage each month</li>
                    <li>Additional closing costs</li>
                    <li>May have variable rate (HELOC type)</li>
                    <li>More complex to refinance later</li>
                    <li>Second mortgage is subordinate in foreclosure</li>
                  </ul>
                </div>
              </div>

              {/* When Each Makes Sense */}
              <h3 className="text-xl font-display font-semibold mt-8 mb-3">When Each Option Makes Sense</h3>
              <div className="space-y-4 text-muted-foreground">
                <div className="border-l-4 border-green-500 pl-4">
                  <h4 className="font-semibold text-foreground">Second Mortgage May Be Better If:</h4>
                  <ul className="text-sm mt-1 space-y-1">
                    <li>• PMI rates are high (1%+ of loan annually)</li>
                    <li>• You can get a competitive second mortgage rate</li>
                    <li>• You plan to stay 7+ years (recoup closing costs)</li>
                    <li>• You itemize taxes (deduct interest)</li>
                    <li>• You want to build equity faster</li>
                  </ul>
                </div>
                <div className="border-l-4 border-blue-500 pl-4">
                  <h4 className="font-semibold text-foreground">PMI May Be Better If:</h4>
                  <ul className="text-sm mt-1 space-y-1">
                    <li>• PMI rates are low (0.5% or less)</li>
                    <li>• Second mortgage rates are high</li>
                    <li>• You'll reach 80% LTV quickly (fast appreciation or high payments)</li>
                    <li>• You plan to move within 5 years</li>
                    <li>• You prefer simpler payment structure</li>
                  </ul>
                </div>
              </div>

              {/* Using Calculator Results */}
              <h3 className="text-xl font-display font-semibold mt-8 mb-3">How to Use Your Calculator Results</h3>
              <p className="text-muted-foreground leading-relaxed">
                This calculator compares the total cost of each option over your expected ownership period:
              </p>
              <ul className="text-muted-foreground space-y-2 mt-4">
                <li>
                  <strong>Monthly Payment Comparison:</strong> See the combined payment for each scenario. 
                  Note that PMI payments eventually stop, while second mortgage payments continue until paid off.
                </li>
                <li>
                  <strong>Total Cost Over Time:</strong> The most important metric—which option costs less 
                  over your expected time in the home?
                </li>
                <li>
                  <strong>PMI Cancellation Point:</strong> See when you'd reach 80% LTV and eliminate PMI. 
                  After this point, the PMI option becomes more attractive.
                </li>
                <li>
                  <strong>Break-Even Analysis:</strong> How long until the lower-cost option saves enough 
                  to offset any additional upfront costs?
                </li>
              </ul>

              {/* Eligibility Requirements */}
              <h3 className="text-xl font-display font-semibold mt-8 mb-3">Eligibility for Piggyback Loans</h3>
              <p className="text-muted-foreground leading-relaxed">
                Not all borrowers qualify for piggyback loans. Typical requirements include:
              </p>
              <ul className="text-muted-foreground space-y-2 mt-4">
                <li>
                  <strong>Credit score:</strong> Generally 680+ for second mortgage (higher than first mortgage requirements)
                </li>
                <li>
                  <strong>DTI ratio:</strong> Combined DTI typically under 43% including both loans
                </li>
                <li>
                  <strong>Property type:</strong> Primary residences are easier; investment properties may not qualify
                </li>
                <li>
                  <strong>Lender availability:</strong> Not all lenders offer piggyback loans; you may need different 
                  lenders for first and second mortgages
                </li>
              </ul>

              {/* Who This Is Best For */}
              <h3 className="text-xl font-display font-semibold mt-8 mb-3">Who Benefits Most from Second Mortgages?</h3>
              <ul className="text-muted-foreground space-y-2">
                <li>
                  <strong>High PMI cost markets:</strong> Where PMI rates exceed 1% annually
                </li>
                <li>
                  <strong>Tax-conscious buyers:</strong> Who itemize and can deduct mortgage interest
                </li>
                <li>
                  <strong>Long-term homeowners:</strong> Planning to stay 7+ years to recoup added costs
                </li>
                <li>
                  <strong>Strong credit borrowers:</strong> Who can qualify for competitive second mortgage rates
                </li>
              </ul>

              {/* Related Calculators */}
              <h3 className="text-xl font-display font-semibold mt-8 mb-3">Related Calculators</h3>
              <ul className="text-muted-foreground space-y-2">
                <li>
                  <Link to="/" className="text-primary hover:underline">Mortgage Calculator</Link> — 
                  Calculate your primary mortgage payment with PMI
                </li>
                <li>
                  <Link to="/heloc-calculator/" className="text-primary hover:underline">HELOC Calculator</Link> — 
                  Compare home equity line of credit options
                </li>
                <li>
                  <Link to="/cash-out-refinance-calculator/" className="text-primary hover:underline">Cash-Out Refinance Calculator</Link> — 
                  Alternative for accessing home equity
                </li>
                <li>
                  <Link to="/conventional-mortgage-calculator/" className="text-primary hover:underline">Conventional Loan Calculator</Link> — 
                  See conventional loan options with different down payments
                </li>
              </ul>

              {/* Official Resources */}
              <div className="bg-muted/30 p-6 rounded-lg mt-8">
                <h4 className="font-display font-semibold text-lg mb-4">Official Resources & Citations</h4>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li>
                    <a href="https://www.consumerfinance.gov/ask-cfpb/what-is-private-mortgage-insurance-en-122/" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                      Consumer Financial Protection Bureau (CFPB)
                    </a> — What is Private Mortgage Insurance?
                  </li>
                  <li>
                    <a href="https://www.consumerfinance.gov/ask-cfpb/when-can-i-remove-private-mortgage-insurance-pmi-from-my-loan-en-202/" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                      CFPB
                    </a> — When can I remove PMI?
                  </li>
                  <li>
                    <a href="https://singlefamily.fanniemae.com/originating-underwriting/mortgage-products" target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">
                      Fannie Mae
                    </a> — Mortgage insurance requirements
                  </li>
                </ul>
              </div>
            </section>
            <FaqSection faqs={faqsFromSchema(faqSchema)} />
          </article>
        </main>

        <Footer />
      </div>
    </>
  );
};

export default SecondMortgage;
