import { Helmet } from "react-helmet-async";
import { Link } from "react-router-dom";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/Breadcrumbs";
import TrustLine from "@/components/TrustLine";
import MortgageCalculator from "@/components/MortgageCalculator";
import FaqSection from "@/components/FaqList";
import { formatCurrency } from "@/lib/formatters";
import { MARKET_RATES, averageRate, formatSurveyDate } from "@/lib/marketRates";
import { localCosts, localInsurance, localTax } from "@/lib/localCosts";
import { statePath, states } from "@/lib/states";
import { FIGURES_REVIEWED } from "@/lib/loanLimits";
import { FIGURES_UPDATED } from "@/lib/figuresDate";
import { SITE_URL, webPageSchema } from "@/lib/site";
import {
  BACK_DTI,
  FRONT_DTI,
  PAGE_PRICES,
  PMI_SCORE,
  US_INSURANCE_RATE,
  US_TAX_RATE,
  conventional,
  incomeNeeded,
  interestAt,
  piAt,
  pricePath,
  rateSteps,
  scenarios,
  shortPrice,
  type LoanKind,
} from "@/lib/pricePayment";

const GUIDE_PATH = "/guides/mortgage-payment-by-home-price/";
const LOAN_LINKS: Record<LoanKind, string> = {
  conventional: "/conventional-mortgage-calculator/",
  fha: "/fha-loan-calculator/",
  va: "/va-loan-calculator/",
  usda: "/usda-loan-calculator/",
};
const DEBTS = [0, 250, 500, 1000];

/** The payment on one home price: by loan type, income, rate and state. */
const PricePayment = ({ price }: { price: number }) => {
  const path = pricePath(price);
  const url = `${SITE_URL}${path}`;
  const short = shortPrice(price);
  const full = formatCurrency(price);
  const rate = averageRate(30);
  const rate15 = averageRate(15);
  const week = formatSurveyDate(MARKET_RATES.asOf);

  const rows = scenarios(price, rate);
  const base = rows[0]; // conventional, 20% down
  const ten = rows[1];
  const fha = rows.find((r) => r.kind === "fha")!;
  const usda = rows.find((r) => r.kind === "usda")!;
  const income20 = incomeNeeded(base.total, 0);
  const steps = rateSteps(rate);

  const byState = states
    .map((s) => {
      const c = localCosts(s.code);
      const tax = (localTax(c, price) ?? 0) / 12;
      const ins = (localInsurance(c, price) ?? c.insurance) / 12;
      return { state: s, tax, ins, total: base.pi + tax + ins };
    })
    .sort((a, b) => a.state.name.localeCompare(b.state.name));
  const ranked = [...byState].sort((a, b) => a.total - b.total);
  const cheapest = ranked.slice(0, 3);
  const priciest = ranked.slice(-3).reverse();

  const title = `Mortgage Payment on a ${short} House: Monthly Cost & Income Needed`;
  const description = `A ${full} house costs about ${formatCurrency(base.total)} a month with 20% down at this week's ${rate.toFixed(
    2,
  )}% average rate, including taxes and insurance. See FHA, VA, USDA and 10% down, the income you need, and every state.`;

  const faqs = [
    {
      q: `What is the monthly payment on a ${full} house?`,
      a: `With 20% down (${formatCurrency(base.down)}) and a 30-year fixed rate of ${rate.toFixed(2)}%, principal and interest are ${formatCurrency(
        base.pi,
      )} a month. With property tax and homeowners insurance at typical U.S. rates, the total is about ${formatCurrency(base.total)} a month.`,
    },
    {
      q: `How much income do I need for a ${full} house?`,
      a: `About ${formatCurrency(income20)} a year with 20% down and no other debts, so the payment stays under ${FRONT_DTI}% of gross income. With $500 a month of other debts it's about ${formatCurrency(
        incomeNeeded(base.total, 500),
      )}, to keep all debts under ${BACK_DTI}%.`,
    },
    {
      q: `What is the payment on a ${full} house with 10% down?`,
      a: `About ${formatCurrency(ten.total)} a month: ${formatCurrency(ten.pi)} principal and interest, ${formatCurrency(
        ten.insurance,
      )} PMI (at a ${PMI_SCORE}+ credit score) and ${formatCurrency(ten.taxIns)} property tax and insurance. With an FHA loan and 3.5% down it's about ${formatCurrency(fha.total)}.`,
    },
    {
      q: `What is the payment on a ${full} house with a 15-year mortgage?`,
      a: `With 20% down at this week's average 15-year rate of ${rate15.toFixed(2)}%, principal and interest are ${formatCurrency(
        piAt(price, rate15, 15),
      )} a month, ${formatCurrency(piAt(price, rate15, 15) - base.pi)} more than a 30-year loan, but you'd pay ${formatCurrency(
        interestAt(price, rate, 30) - interestAt(price, rate15, 15),
      )} less interest.`,
    },
  ];

  const schemas = [
    webPageSchema(url, title, FIGURES_REVIEWED, FIGURES_UPDATED),
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
        { "@type": "ListItem", position: 2, name: "Payment by Home Price", item: `${SITE_URL}${GUIDE_PATH}` },
        { "@type": "ListItem", position: 3, name: `${short} House`, item: url },
      ],
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: faqs.map((f) => ({ "@type": "Question", name: f.q, acceptedAnswer: { "@type": "Answer", text: f.a } })),
    },
  ];

  return (
    <>
      <Helmet>
        <title>{title}</title>
        <meta name="description" content={description} />
        <meta name="robots" content="index, follow" />
        <link rel="canonical" href={url} />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={description} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={url} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content={title} />
        <meta name="twitter:description" content={description} />
        {schemas.map((s) => (
          <script key={s["@type"]} type="application/ld+json">
            {JSON.stringify(s)}
          </script>
        ))}
      </Helmet>

      <div className="min-h-screen flex flex-col">
        <Header />

        <main id="main-content" className="flex-1 container py-8 sm:py-12">
          <article>
            <header className="page-header">
              <Breadcrumbs trail={[{ label: "Payment by Home Price", to: GUIDE_PATH }, { label: `${short} House` }]} />
              <h1 className="mb-4 text-3xl font-display font-bold text-foreground sm:text-4xl lg:text-5xl">
                Mortgage Payment on a {full} House
              </h1>
              <p className="text-lg text-muted-foreground">
                With 20% down at this week's average rate of {rate.toFixed(2)}%, a {full} house costs{" "}
                <strong className="text-foreground">{formatCurrency(base.pi)} a month</strong> in principal and interest, or
                about <strong className="text-foreground">{formatCurrency(base.total)}</strong> with property tax and
                insurance. You'd need an income of about {formatCurrency(income20)}.
              </p>
              <TrustLine />
            </header>

            <MortgageCalculator
              initial={{ homePrice: price, propertyTaxRate: US_TAX_RATE, homeInsurance: Math.round((price * US_INSURANCE_RATE) / 100 / 10) * 10 }}
            />

            <div className="hub-content page-section">
              <h2>Payment on a {full} house by loan type</h2>
              <p>
                The same house at this week's {rate.toFixed(2)}% average 30-year rate ({week}, Freddie Mac), with each loan
                type's usual down payment and mortgage insurance:
              </p>
              <div className="hub-table-wrap">
                <table>
                  <caption className="sr-only">Monthly payment on a {full} house by loan type</caption>
                  <thead>
                    <tr>
                      <th scope="col">Loan</th>
                      <th scope="col">Down payment</th>
                      <th scope="col">Principal and interest</th>
                      <th scope="col">Mortgage insurance</th>
                      <th scope="col">Total a month</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((r) => (
                      <tr key={r.label}>
                        <th scope="row">
                          <Link to={LOAN_LINKS[r.kind]}>{r.label}</Link>
                          {r.caveat && <span className="block text-xs font-normal text-muted-foreground">{r.caveat}</span>}
                        </th>
                        <td data-label="Down payment">{formatCurrency(r.down)}</td>
                        <td data-label="Principal and interest">{formatCurrency(r.pi)}</td>
                        <td data-label="Mortgage insurance">{r.insurance > 0 ? formatCurrency(r.insurance) : "None"}</td>
                        <td data-label="Total a month">
                          <strong>{formatCurrency(r.total)}</strong>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="hub-note">
                Totals include {formatCurrency(base.taxIns)} a month of property tax ({US_TAX_RATE}% a year) and homeowners
                insurance ({US_INSURANCE_RATE}% a year), near the U.S. averages. PMI assumes a {PMI_SCORE}+ credit score.
                FHA includes the 1.75% upfront MIP in the loan, VA the 2.15% first-use funding fee, and USDA the 1%
                guarantee fee. FHA, VA and USDA rates are often a little lower than conventional rates. No HOA dues.
              </p>
              <p>
                With no down payment, a <Link to="/usda-loan-calculator/">USDA loan</Link> costs about{" "}
                {formatCurrency(usda.total)} a month
                {usda.caveat
                  ? `, but at this price it ${usda.caveat.charAt(0).toLowerCase()}${usda.caveat.slice(1)}.`
                  : ` if the home is in an eligible rural or suburban area and your household income is under the limit.`}{" "}
                Work out the fees with the <Link to="/usda-funding-fee-calculator/">USDA funding fee calculator</Link>.
              </p>

              <h2>How much income you need for a {full} house</h2>
              <p>
                Lenders usually want your housing payment under {FRONT_DTI}% of your gross monthly income and all your
                debts under {BACK_DTI}%. The income that takes, by your other monthly debt payments:
              </p>
              <div className="hub-table-wrap">
                <table>
                  <caption className="sr-only">Income needed for a {full} house</caption>
                  <thead>
                    <tr>
                      <th scope="col">Other debts a month</th>
                      <th scope="col">20% down</th>
                      <th scope="col">10% down</th>
                      <th scope="col">FHA, 3.5% down</th>
                    </tr>
                  </thead>
                  <tbody>
                    {DEBTS.map((d) => (
                      <tr key={d}>
                        <th scope="row">{formatCurrency(d)}</th>
                        <td data-label="20% down">{formatCurrency(incomeNeeded(base.total, d))}</td>
                        <td data-label="10% down">{formatCurrency(incomeNeeded(ten.total, d))}</td>
                        <td data-label="FHA">{formatCurrency(incomeNeeded(fha.total, d, 31, 43))}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="hub-note">
                Yearly gross income. FHA uses its 31% and 43% guidelines; many lenders allow more with strong credit or
                savings. Check your own numbers with the{" "}
                <Link to="/mortgage-qualification-calculator/">mortgage qualification calculator</Link>.
              </p>

              <h2>Payment by interest rate</h2>
              <p>Principal and interest on the {formatCurrency(base.loan)} loan (20% down):</p>
              <div className="hub-table-wrap">
                <table>
                  <caption className="sr-only">Payment on a {full} house by interest rate</caption>
                  <thead>
                    <tr>
                      <th scope="col">Rate</th>
                      <th scope="col">30-year</th>
                      <th scope="col">15-year</th>
                      <th scope="col">30-year total interest</th>
                    </tr>
                  </thead>
                  <tbody>
                    {steps.map((r) => (
                      <tr key={r}>
                        <th scope="row">{r.toFixed(2)}%</th>
                        <td data-label="30-year">{formatCurrency(piAt(price, r, 30))}</td>
                        <td data-label="15-year">{formatCurrency(piAt(price, r, 15))}</td>
                        <td data-label="Total interest">{formatCurrency(interestAt(price, r, 30))}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p>
                Each half point adds about {formatCurrency(piAt(price, rate + 0.5, 30) - base.pi)} a month. Compare terms
                with the <Link to="/15-vs-30-year-mortgage-calculator/">15 vs. 30-year calculator</Link>, or see whether{" "}
                <Link to="/mortgage-points-calculator/">paying points</Link> to lower the rate pays off.
              </p>

              <h2>Payment on a {full} house in each state</h2>
              <p>
                Property tax and insurance change the payment by hundreds of dollars from state to state. With 20% down, it's
                lowest in {cheapest.map((c) => `${c.state.name} (${formatCurrency(c.total)})`).join(", ")} and highest in{" "}
                {priciest.map((c) => `${c.state.name} (${formatCurrency(c.total)})`).join(", ")}.
              </p>
              <div className="hub-table-wrap max-h-[520px] overflow-auto">
                <table>
                  <caption className="sr-only">Monthly payment on a {full} house by state</caption>
                  <thead>
                    <tr>
                      <th scope="col">State</th>
                      <th scope="col">Property tax</th>
                      <th scope="col">Insurance</th>
                      <th scope="col">Total a month</th>
                    </tr>
                  </thead>
                  <tbody>
                    {byState.map((r) => (
                      <tr key={r.state.code}>
                        <th scope="row">
                          <Link to={statePath(r.state)}>{r.state.name}</Link>
                        </th>
                        <td data-label="Property tax">{formatCurrency(r.tax)}</td>
                        <td data-label="Insurance">{formatCurrency(r.ins)}</td>
                        <td data-label="Total a month">{formatCurrency(r.total)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <p className="hub-note">
                20% down, {formatCurrency(base.pi)} principal and interest. State average effective tax rates (Tax
                Foundation) and average homeowners premiums (NAIC), scaled to a {full} home. Each state's calculator has
                county tax rates.
              </p>

              <h2>Payments on other home prices</h2>
              <ul>
                {PAGE_PRICES.filter((p) => p !== price).map((p) => (
                  <li key={p}>
                    <Link to={pricePath(p)}>Mortgage payment on a {formatCurrency(p)} house</Link>:{" "}
                    {formatCurrency(conventional(p, 20, rate).total)} a month with 20% down
                  </li>
                ))}
              </ul>
              <p>
                All prices on one page: <Link to={GUIDE_PATH}>monthly mortgage payment by home price</Link>. To start from
                your budget instead, see <Link to="/house-affordability/">how much house you can afford</Link>.
              </p>
            </div>

            <FaqSection faqs={faqs} />
          </article>
        </main>

        <Footer />
      </div>
    </>
  );
};

export default PricePayment;
