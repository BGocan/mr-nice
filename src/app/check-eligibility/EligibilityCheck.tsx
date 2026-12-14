"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { IllustrativeNotice } from "@/components/IllustrativeNotice";
import type { EligibilityResult } from "@/lib/finance/eligibility";
import { formatPct } from "@/lib/finance/quote";
import { formatGBP } from "@/lib/money";

const STEPS = ["About you", "Your money", "Your result"];

export function EligibilityCheck({ defaultAmount, productName }: { defaultAmount: number; productName?: string }) {
  const [step, setStep] = useState(0);
  const [data, setData] = useState<Record<string, string>>({ amount: String(defaultAmount / 100) });
  const [result, setResult] = useState<EligibilityResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const headingRef = useRef<HTMLHeadingElement>(null);

  const go = (n: number) => {
    setStep(n);
    setTimeout(() => headingRef.current?.focus(), 0);
  };

  const collect = (form: HTMLFormElement) => {
    const fd = new FormData(form);
    const next = { ...data };
    fd.forEach((v, k) => (next[k] = String(v)));
    setData(next);
    return next;
  };

  async function submit(form: HTMLFormElement) {
    const all = collect(form);
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/eligibility", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          firstName: all.firstName,
          lastName: all.lastName,
          dateOfBirth: all.dateOfBirth,
          postcode: all.postcode,
          employmentStatus: all.employmentStatus,
          monthlyIncome: Math.round(Number(all.monthlyIncome) * 100),
          monthlyOutgoings: Math.round(Number(all.monthlyOutgoings) * 100),
          amount: Math.round(Number(all.amount) * 100),
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error ?? "Something went wrong");
      setResult(json.result);
      go(2);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <ol className="stepper" aria-label="Progress">
        {STEPS.map((s, i) => (
          <li key={s} aria-current={i === step ? "step" : undefined} className={i < step ? "done" : undefined}>
            Step {i + 1}: {s}
          </li>
        ))}
      </ol>

      {step === 0 && (
        <form
          className="panel"
          onSubmit={(e) => {
            e.preventDefault();
            collect(e.currentTarget);
            go(1);
          }}
        >
          <h2 ref={headingRef} tabIndex={-1}>About you</h2>
          <div className="field-row">
            <div className="field">
              <label htmlFor="firstName">First name</label>
              <input id="firstName" name="firstName" type="text" required autoComplete="given-name" defaultValue={data.firstName} />
            </div>
            <div className="field">
              <label htmlFor="lastName">Last name</label>
              <input id="lastName" name="lastName" type="text" required autoComplete="family-name" defaultValue={data.lastName} />
            </div>
          </div>
          <div className="field-row">
            <div className="field">
              <label htmlFor="dateOfBirth">Date of birth</label>
              <input id="dateOfBirth" name="dateOfBirth" type="date" required autoComplete="bday" defaultValue={data.dateOfBirth} />
            </div>
            <div className="field">
              <label htmlFor="postcode">Postcode</label>
              <input id="postcode" name="postcode" type="text" required autoComplete="postal-code" defaultValue={data.postcode} />
            </div>
          </div>
          <div className="field">
            <label htmlFor="employmentStatus">Employment</label>
            <select id="employmentStatus" name="employmentStatus" defaultValue={data.employmentStatus ?? "employed"}>
              <option value="employed">Employed</option>
              <option value="self-employed">Self-employed</option>
              <option value="retired">Retired</option>
              <option value="student">Student</option>
              <option value="unemployed">Not working</option>
              <option value="other">Other</option>
            </select>
          </div>
          <button className="btn btn-primary">Continue</button>
        </form>
      )}

      {step === 1 && (
        <form
          className="panel"
          onSubmit={(e) => {
            e.preventDefault();
            submit(e.currentTarget);
          }}
        >
          <h2 ref={headingRef} tabIndex={-1}>Your money</h2>
          <p className="muted">Rough figures are fine. This helps make sure any plan is affordable for you.</p>
          <div className="field">
            <label htmlFor="monthlyIncome">
              Monthly income after tax (£)
              <span className="hint">Include wages, benefits and pensions.</span>
            </label>
            <input id="monthlyIncome" name="monthlyIncome" type="number" min={0} step={1} inputMode="numeric" required defaultValue={data.monthlyIncome} />
          </div>
          <div className="field">
            <label htmlFor="monthlyOutgoings">
              Monthly outgoings (£)
              <span className="hint">Rent or mortgage, bills, food, travel and other credit repayments.</span>
            </label>
            <input id="monthlyOutgoings" name="monthlyOutgoings" type="number" min={0} step={1} inputMode="numeric" required defaultValue={data.monthlyOutgoings} />
          </div>
          <div className="field">
            <label htmlFor="amount">
              How much would you like to borrow? (£)
              {productName && <span className="hint">For: {productName}</span>}
            </label>
            <input id="amount" name="amount" type="number" min={1} step={1} inputMode="numeric" required defaultValue={data.amount} />
          </div>
          <div className="callout callout-sage">
            By continuing, you agree to our lending partner carrying out a <strong>soft search</strong> of your credit file. It won&apos;t
            affect your credit score and other lenders can&apos;t see it. (Demo: no search is carried out.)
          </div>
          {error && <p className="error-text" role="alert">{error}</p>}
          <div className="btn-row">
            <button className="btn btn-primary" disabled={busy}>{busy ? "Checking…" : "Check my eligibility"}</button>
            <button type="button" className="btn btn-quiet" onClick={() => go(0)}>Back</button>
          </div>
        </form>
      )}

      {step === 2 && result && (
        <div className={`panel result-${result.outcome}`}>
          <h2 ref={headingRef} tabIndex={-1}>
            {result.outcome === "likely" && "You're likely to be accepted"}
            {result.outcome === "possible" && "You may be accepted"}
            {result.outcome === "unlikely" && "Finance isn't likely right now"}
          </h2>
          <p>{result.message}</p>
          {result.indicativeAprBps !== undefined && (
            <dl className="quote-figures">
              <div><dt>Indicative APR</dt><dd>{formatPct(result.indicativeAprBps)}</dd></div>
              {result.indicativeLimit !== undefined && (
                <div><dt>Indicative limit</dt><dd>{formatGBP(result.indicativeLimit)}</dd></div>
              )}
            </dl>
          )}
          <IllustrativeNotice />
          {result.outcome === "unlikely" ? (
            <>
              <p>
                That&apos;s nothing to be embarrassed about, and nothing has been recorded on your file. If money is tight, free and
                confidential help is available:
              </p>
              <ul>
                <li><a href="https://www.moneyhelper.org.uk/">MoneyHelper</a></li>
                <li><a href="https://www.stepchange.org/">StepChange Debt Charity</a></li>
              </ul>
              <Link href="/shop" className="btn">Back to shop</Link>
            </>
          ) : (
            <>
              <p className="small muted">
                When you apply at checkout, the lender will do a full (hard) credit search. That search is visible to other lenders.
              </p>
              <div className="btn-row">
                <Link href="/shop" className="btn btn-primary">Continue shopping</Link>
                <Link href="/basket" className="btn">Go to basket</Link>
              </div>
            </>
          )}
        </div>
      )}
    </>
  );
}
