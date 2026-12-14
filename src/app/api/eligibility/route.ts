import { NextResponse } from "next/server";
import { MockEligibilityProvider, type EligibilityInput } from "@/lib/finance/eligibility";

const EMPLOYMENT = ["employed", "self-employed", "retired", "student", "unemployed", "other"] as const;

export async function POST(request: Request) {
  let b: Partial<EligibilityInput>;
  try {
    b = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  const nums = [b.monthlyIncome, b.monthlyOutgoings, b.amount];
  if (!b.firstName || !b.lastName || !b.dateOfBirth || !b.postcode || !EMPLOYMENT.includes(b.employmentStatus as never) || nums.some((n) => typeof n !== "number" || !Number.isFinite(n) || n < 0)) {
    return NextResponse.json({ error: "Please check your answers and try again." }, { status: 400 });
  }
  const dob = new Date(b.dateOfBirth);
  const adult = new Date(dob.getFullYear() + 18, dob.getMonth(), dob.getDate()) <= new Date();
  if (Number.isNaN(dob.getTime()) || !adult) {
    return NextResponse.json({ error: "You need to be 18 or over to apply for finance." }, { status: 422 });
  }
  // In production: call the lender's soft-search API here. The mock does no credit search.
  const result = await new MockEligibilityProvider().check(b as EligibilityInput);
  return NextResponse.json({ result });
}
