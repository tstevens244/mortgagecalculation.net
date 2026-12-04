import { monthlyPayment } from "./mortgageMath.ts";
import { pmiRate } from "./pmi.ts";
import { fhaMip, usdaFees, vaFeeRate } from "./feeMath.ts";
import { CONFORMING_LIMIT, FHA_LIMIT_FLOOR } from "./loanLimits.ts";

/*
 * "Mortgage payment on a $300K house" pages: the payment on one home price for
 * each common loan type, down payment, rate and state. Pure functions, so the
 * figures are tested in scripts/test-math.ts.
 */

/** Home prices with their own page. Keep in sync with PRICE_SLUGS in scripts/routes.cjs. */
export const PAGE_PRICES = [200_000, 250_000, 300_000, 350_000, 400_000, 450_000, 500_000, 600_000, 750_000, 1_000_000];

/** Near the U.S. average effective property tax rate and insurance cost, % of the price a year. */
export const US_TAX_RATE = 1.1;
export const US_INSURANCE_RATE = 0.5;

/** USDA income limit for a 1–4 person household in most counties. */
export const USDA_INCOME_LIMIT = 119_850;

/** Front-end and back-end DTI limits lenders commonly use for a conventional loan. */
export const FRONT_DTI = 28;
export const BACK_DTI = 36;
/** Credit score the PMI estimates assume. */
export const PMI_SCORE = 740;

/** "$300K", "$1M" */
export const shortPrice = (price: number) => (price >= 1_000_000 ? `$${price / 1_000_000}M` : `$${price / 1000}K`);

/** URL slug: "mortgage-payment-on-300k-house", "mortgage-payment-on-1-million-house". */
export const priceSlug = (price: number) =>
  `mortgage-payment-on-${price >= 1_000_000 ? `${price / 1_000_000}-million` : `${price / 1000}k`}-house`;
export const pricePath = (price: number) => `/${priceSlug(price)}/`;

export interface PriceCosts {
  /** Property tax, % of value a year. */
  taxRate: number;
  /** Insurance, % of value a year. */
  insuranceRate: number;
}

export const US_COSTS: PriceCosts = { taxRate: US_TAX_RATE, insuranceRate: US_INSURANCE_RATE };

export type LoanKind = "conventional" | "fha" | "va" | "usda";

export interface Scenario {
  kind: LoanKind;
  label: string;
  downPercent: number;
  down: number;
  /** Loan including any financed upfront fee. */
  loan: number;
  pi: number;
  /** PMI, FHA MIP or the USDA annual fee, a month. VA has none. */
  insurance: number;
  /** Property tax and homeowners insurance, a month. */
  taxIns: number;
  total: number;
  /** Upfront fee rolled into the loan (FHA MIP, VA funding fee, USDA guarantee fee). */
  upfrontFee: number;
  /** Why the scenario may not apply at this price, or null. */
  caveat: string | null;
}

export const taxInsMonthly = (price: number, costs: PriceCosts = US_COSTS) => (price * (costs.taxRate + costs.insuranceRate)) / 100 / 12;

/** Conventional loan with PMI below 20% down. */
export function conventional(price: number, downPercent: number, rate: number, costs: PriceCosts = US_COSTS, termYears = 30): Scenario {
  const down = (price * downPercent) / 100;
  const loan = price - down;
  const pi = monthlyPayment(loan, rate, termYears * 12);
  const insurance = (loan * pmiRate(100 - downPercent, PMI_SCORE)) / 100 / 12;
  const taxIns = taxInsMonthly(price, costs);
  return {
    kind: "conventional",
    label: `Conventional, ${downPercent}% down`,
    downPercent,
    down,
    loan,
    pi,
    insurance,
    taxIns,
    total: pi + insurance + taxIns,
    upfrontFee: 0,
    caveat: loan > CONFORMING_LIMIT ? "Above the conforming limit in most counties: a jumbo loan" : null,
  };
}

/** Every loan type at its usual minimum down payment, plus conventional at 5, 10 and 20%. */
export function scenarios(price: number, rate: number, costs: PriceCosts = US_COSTS): Scenario[] {
  const taxIns = taxInsMonthly(price, costs);
  const fhaDown = price * 0.035;
  const fha = fhaMip({ price, down: fhaDown, ratePercent: rate, termYears: 30 });
  const fhaPi = monthlyPayment(fha.loan, rate, 360);
  const vaRate = vaFeeRate("purchase", true, 0, false);
  const vaFee = (price * vaRate) / 100;
  const vaPi = monthlyPayment(price + vaFee, rate, 360);
  const usda = usdaFees({ price, down: 0, ratePercent: rate, financed: true });
  const usdaTotal = usda.pi + usda.firstMonthly + taxIns;

  return [
    conventional(price, 20, rate, costs),
    conventional(price, 10, rate, costs),
    conventional(price, 5, rate, costs),
    {
      kind: "fha",
      label: "FHA, 3.5% down",
      downPercent: 3.5,
      down: fhaDown,
      loan: fha.loan,
      pi: fhaPi,
      insurance: fha.monthly,
      taxIns,
      total: fhaPi + fha.monthly + taxIns,
      upfrontFee: fha.upfront,
      caveat: fha.baseLoan > FHA_LIMIT_FLOOR ? "Above the FHA limit in most counties" : null,
    },
    {
      kind: "va",
      label: "VA, 0% down",
      downPercent: 0,
      down: 0,
      loan: price + vaFee,
      pi: vaPi,
      insurance: 0,
      taxIns,
      total: vaPi + taxIns,
      upfrontFee: vaFee,
      caveat: null,
    },
    {
      kind: "usda",
      label: "USDA, 0% down",
      downPercent: 0,
      down: 0,
      loan: usda.loan,
      pi: usda.pi,
      insurance: usda.firstMonthly,
      taxIns,
      total: usdaTotal,
      upfrontFee: usda.upfront,
      caveat:
        incomeNeeded(usdaTotal, 0, 29, 41) > USDA_INCOME_LIMIT
          ? `Needs more income than the USDA limit (${formatK(USDA_INCOME_LIMIT)} in most counties)`
          : null,
    },
  ];
}

const formatK = (v: number) => `$${Math.round(v / 1000)}K`;

/**
 * Yearly gross income needed for a monthly housing payment, given other monthly
 * debt payments, under front-end and back-end DTI limits (%). Rounded up to $1,000.
 */
export function incomeNeeded(housing: number, otherDebts: number, front = FRONT_DTI, back = BACK_DTI): number {
  const monthly = Math.max(housing / (front / 100), (housing + otherDebts) / (back / 100));
  return Math.ceil((monthly * 12) / 1000) * 1000;
}

/** Principal and interest on the 20%-down loan at a rate and term. */
export const piAt = (price: number, rate: number, termYears: number) => monthlyPayment(price * 0.8, rate, termYears * 12);

/** Total interest over the life of the 20%-down loan. */
export const interestAt = (price: number, rate: number, termYears: number) => piAt(price, rate, termYears) * termYears * 12 - price * 0.8;

/** Rates to show around the current average: whole and half points from 1.5 below to 1.5 above. */
export function rateSteps(current: number): number[] {
  const start = Math.floor((current - 1.5) * 2) / 2;
  return Array.from({ length: 7 }, (_, i) => start + i * 0.5).filter((r) => r > 0);
}
