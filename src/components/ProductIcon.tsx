import type { Category } from "@/lib/catalogue/types";

const ICONS: Record<Category, string> = {
  "fridges-freezers": "🧊",
  "washing-machines": "🫧",
  televisions: "📺",
  "small-appliances": "🔌",
};

export function ProductIcon({ category, large }: { category: Category; large?: boolean }) {
  return (
    <div className={`product-icon cat-${category}${large ? " large" : ""}`} aria-hidden>
      {ICONS[category]}
    </div>
  );
}
