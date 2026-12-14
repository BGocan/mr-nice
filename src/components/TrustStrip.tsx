import { BRAND } from "@/config/brand";

const ITEMS = [
  { title: "£0 markup", body: `You pay ${BRAND.samePriceAs}.` },
  { title: "Prices checked daily", body: "Every price shows when it was last checked." },
  { title: "Soft search first", body: "See if you're likely to be accepted without affecting your score." },
  { title: "No commission", body: "We take nothing from our lending partner." },
];

export function TrustStrip() {
  return (
    <section className="trust-strip" aria-label="Our promises">
      <ul className="container">
        {ITEMS.map((i) => (
          <li key={i.title}>
            <span className="tick" aria-hidden="true">✓</span>
            <span>
              <strong>{i.title}</strong>
              <span className="muted">{i.body}</span>
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
