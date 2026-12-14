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
    // Prices always come from the catalogue on the server; anything the browser sends is ignored.
    const order = await checkout({
      lines,
      paymentMethod: body.paymentMethod,
      depositPct: body.depositPct === undefined ? undefined : Number(body.depositPct),
      termMonths: body.termMonths === undefined ? undefined : Number(body.termMonths),
      customer: c,
    });
    // Internal economics never leave the server.
    const { ledger: _ledger, economics: _economics, purchaseOrder: _po, ...publicOrder } = order;
    return NextResponse.json({ order: publicOrder });
  } catch (err) {
    if (err instanceof CheckoutError) return NextResponse.json({ error: err.message }, { status: 422 });
    console.error(err);
    return NextResponse.json({ error: "Something went wrong placing your order." }, { status: 500 });
  }
}
