import { NextResponse } from "next/server";
import { checkout, CheckoutError, type CheckoutInput } from "@/lib/orders";

export async function POST(request: Request) {
  let body: CheckoutInput;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const c = body?.customer;
  if (!c?.firstName || !c?.lastName || !c?.email || !c?.postcode || !c?.address) {
    return NextResponse.json({ error: "Please fill in all your details." }, { status: 400 });
  }
  if (body.paymentMethod !== "finance" && body.paymentMethod !== "card") {
    return NextResponse.json({ error: "Choose how you want to pay." }, { status: 400 });
  }
  const lines = Array.isArray(body.lines) ? body.lines.map((l) => ({ sku: String(l.sku), quantity: Number(l.quantity) })) : [];

  try {
    // Prices are always taken from the catalogue on the server; any price sent by the browser is ignored.
    const order = await checkout({ lines, paymentMethod: body.paymentMethod, customer: c });
    return NextResponse.json({ order });
  } catch (err) {
    if (err instanceof CheckoutError) return NextResponse.json({ error: err.message }, { status: 422 });
    console.error(err);
    return NextResponse.json({ error: "Something went wrong placing your order." }, { status: 500 });
  }
}
