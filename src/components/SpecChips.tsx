import type { Product } from "@/lib/catalogue/types";

export function EnergyBadge({ rating }: { rating: NonNullable<Product["energyRating"]> }) {
  return (
    <span className={`energy energy-${rating}`} title={`Energy class ${rating}`}>
      {rating}
      <span className="visually-hidden"> energy class</span>
    </span>
  );
}

export function SpecChips({ product }: { product: Product }) {
  const d = product.dimensionsCm;
  return (
    <ul className="chips" aria-label="Key specs">
      {product.energyRating && (
        <li>
          Energy <EnergyBadge rating={product.energyRating} />
        </li>
      )}
      {d && (
        <li>
          {d.w} W × {d.h} H × {d.d} D cm
        </li>
      )}
      {product.specs.slice(0, 1).map((s) => (
        <li key={s}>{s}</li>
      ))}
    </ul>
  );
}
