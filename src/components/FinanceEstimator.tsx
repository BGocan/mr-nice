"use client";

import Link from "next/link";
import { useId, useState } from "react";
import { LENDER } from "@/config/lender";
import { depositOptions, formatPct, quote } from "@/lib/finance/quote";
import { formatGBP, type Pence } from "@/lib/money";

interface Props {
  price: Pence;
  /** Called whenever the plan changes (used by checkout). */
  onChange?: (plan: { depositPct: number; termMonths: number }) => void;
  initialDepositPct?: number;
  initialTermMonths?: number;
  /** Show the "check eligibility" call to action. */
  showEligibilityCta?: boolean;
  sku?: string;
  headingLevel?: "h2" | "h3";
}

/**
 * Interactive, keyboard-accessible finance estimator. The cash price is fixed:
 * only the deposit and term change. Every monthly figure is shown with total
 * payable and APR beside it.
 */
export function FinanceEstimator({
  price,
  onChange,
  initialDepositPct = LENDER.defaultDepositPct,
  initialTermMonths = LENDER.defaultTermMonths,
  showEligibilityCta = true,
  sku,
  headingLevel: H = "h2",
}: Props) {
  const id = useId();
  const [depositPct, setDepositPct] = useState(initialDepositPct);
  const [termMonths, setTermMonths] = useState(initialTermMonths);
  const q = quote({ price, depositPct, termMonths });
  const deposits = depositOptions();

  const update = (d: number, t: number) => {
    setDepositPct(d);
    setTermMonths(t);
    onChange?.({ depositPct: d, termMonths: t });
  };

  return (
    <section className="estimator" aria-labelledby={`${id}-title`}>
      <div className="estimator-head">
        <H id={`${id}-title`}>Spread the cost</H>
        <span className="badge badge-forest">Representative {formatPct(LENDER.representativeAprBps)} APR</span>
      </div>
      <p className="muted small">
        Cash price {formatGBP(price)}. We add nothing to the price and take no commission from the lender.
      </p>

      <div className="controls">
        <div>
          <div className="control-head">
            <label htmlFor={`${id}-deposit`}>Deposit</label>
            <output htmlFor={`${id}-deposit`} aria-live="polite">
              {formatGBP(q.deposit)} ({depositPct}%)
            </output>
          </div>
          <input
            id={`${id}-deposit`}
            type="range"
            min={LENDER.depositMinPct}
            max={LENDER.depositMaxPct}
            step={LENDER.depositStepPct}
            value={depositPct}
            aria-valuetext={`${depositPct}% deposit, ${formatGBP(q.deposit)}`}
            onChange={(e) => update(Number(e.target.value), termMonths)}
          />
          <label className="hint" htmlFor={`${id}-deposit-select`}>
            Or choose from a list
          </label>
          <select id={`${id}-deposit-select`} value={depositPct} onChange={(e) => update(Number(e.target.value), termMonths)}>
            {deposits.map((d) => (
              <option key={d} value={d}>
                {d === 0 ? "No deposit" : `${d}% deposit (${formatGBP(Math.round((price * d) / 100))})`}
              </option>
            ))}
          </select>
        </div>

        <fieldset>
          <legend>Pay over</legend>
          <div className="terms">
            {LENDER.termsMonths.map((t) => (
              <label key={t}>
                <input type="radio" name={`${id}-term`} value={t} checked={termMonths === t} onChange={() => update(depositPct, t)} />
                <span>{t} months</span>
              </label>
            ))}
          </div>
        </fieldset>
      </div>

      <dl className="quote-figures" aria-live="polite">
        <div>
          <dt>Monthly payment</dt>
          <dd>{formatGBP(q.monthly)}</dd>
        </div>
        <div>
          <dt>Total payable</dt>
          <dd>{formatGBP(q.totalPayable)}</dd>
        </div>
        <div>
          <dt>Amount of credit</dt>
          <dd>{formatGBP(q.credit)}</dd>
        </div>
        <div>
          <dt>Interest you pay</dt>
          <dd>{formatGBP(q.totalInterest)}</dd>
        </div>
        <div className="wide">
          <dt>Rate</dt>
          <dd style={{ fontSize: 17 }}>
            {formatPct(q.aprBps)} APR representative · {formatPct(q.interestRateBps)} p.a. fixed interest
          </dd>
        </div>
      </dl>

      {!q.withinLimits && (
        <p className="error-text" role="alert">
          Our lending partner lends between {formatGBP(LENDER.minCreditPence)} and {formatGBP(LENDER.maxCreditPence)}. Try a different
          deposit.
        </p>
      )}

      <div className="rep-example">
        <strong>Representative example{LENDER.illustrative ? " (illustrative – subject to status)" : ""}</strong>
        Cash price {formatGBP(q.cashPrice)}. Deposit {formatGBP(q.deposit)}. Total amount of credit {formatGBP(q.credit)}. {q.termMonths}{" "}
        monthly payments of {formatGBP(q.monthly)}. Total amount payable {formatGBP(q.totalPayable)}. Interest rate{" "}
        {formatPct(q.interestRateBps)} p.a. (fixed). Representative {formatPct(q.aprBps)} APR.
      </div>
      {LENDER.illustrative && (
        <p className="small" style={{ color: "var(--amber-ink)" }}>
          <strong>Illustrative example – subject to status.</strong> Not an offer of credit. Your rate is set by our lending partner
          and may be higher or lower.
        </p>
      )}

      {showEligibilityCta && (
        <div className="btn-row" style={{ marginTop: 16 }}>
          <Link className="btn btn-primary" href={`/check-eligibility?amount=${q.credit}${sku ? `&sku=${sku}` : ""}`}>
            Check eligibility
          </Link>
          <span className="small muted">Soft search: won&apos;t affect your credit score</span>
        </div>
      )}
    </section>
  );
}
