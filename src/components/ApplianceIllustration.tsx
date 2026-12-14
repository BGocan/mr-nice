import type { Category } from "@/lib/catalogue/types";

/**
 * Neutral vector illustrations, one per category. Used whenever a product has
 * no official image URL. Decorative: hidden from screen readers.
 */
const stroke = { stroke: "#1C2230", strokeWidth: 3, strokeLinecap: "round" as const, strokeLinejoin: "round" as const };

export function ApplianceIllustration({ category }: { category: Category }) {
  return (
    <svg viewBox="0 0 120 140" aria-hidden="true" focusable="false" fill="none">
      {ART[category]}
    </svg>
  );
}

const ART: Record<Category, React.ReactNode> = {
  "fridges-freezers": (
    <g>
      <rect x="28" y="8" width="64" height="124" rx="8" fill="#FFFFFF" {...stroke} />
      <line x1="28" y1="58" x2="92" y2="58" {...stroke} />
      <line x1="80" y1="24" x2="80" y2="44" {...stroke} stroke="#1F5C4A" strokeWidth={4} />
      <line x1="80" y1="70" x2="80" y2="100" {...stroke} stroke="#1F5C4A" strokeWidth={4} />
      <rect x="34" y="128" width="8" height="6" fill="#1C2230" />
      <rect x="78" y="128" width="8" height="6" fill="#1C2230" />
    </g>
  ),
  "washing-machines": (
    <g>
      <rect x="18" y="16" width="84" height="112" rx="8" fill="#FFFFFF" {...stroke} />
      <line x1="18" y1="38" x2="102" y2="38" {...stroke} />
      <circle cx="34" cy="27" r="4" fill="#1F5C4A" />
      <rect x="66" y="23" width="26" height="8" rx="3" fill="#E8F0EC" {...stroke} strokeWidth={2} />
      <circle cx="60" cy="82" r="30" fill="#E8F0EC" {...stroke} />
      <circle cx="60" cy="82" r="20" fill="#FFFFFF" {...stroke} />
      <path d="M46 86 q7 -8 14 0 t14 0" {...stroke} stroke="#1F5C4A" />
    </g>
  ),
  cookers: (
    <g>
      <rect x="18" y="18" width="84" height="112" rx="6" fill="#FFFFFF" {...stroke} />
      <rect x="18" y="10" width="84" height="10" rx="3" fill="#E8F0EC" {...stroke} />
      <circle cx="32" cy="30" r="3" fill="#1C2230" /><circle cx="46" cy="30" r="3" fill="#1C2230" /><circle cx="74" cy="30" r="3" fill="#1C2230" /><circle cx="88" cy="30" r="3" fill="#1C2230" />
      <rect x="28" y="44" width="64" height="30" rx="4" fill="#F3EDE4" {...stroke} />
      <rect x="28" y="84" width="64" height="38" rx="4" fill="#F3EDE4" {...stroke} />
      <line x1="40" y1="90" x2="80" y2="90" {...stroke} stroke="#A64B26" />
    </g>
  ),
  televisions: (
    <g>
      <rect x="6" y="22" width="108" height="72" rx="6" fill="#FFFFFF" {...stroke} />
      <rect x="14" y="30" width="92" height="56" rx="2" fill="#E8F0EC" />
      <path d="M22 76 l20 -22 l14 14 l10 -10 l20 18" {...stroke} stroke="#1F5C4A" />
      <line x1="60" y1="94" x2="60" y2="112" {...stroke} />
      <line x1="38" y1="114" x2="82" y2="114" {...stroke} />
    </g>
  ),
  "home-essentials": (
    <g>
      <rect x="12" y="44" width="96" height="62" rx="8" fill="#FFFFFF" {...stroke} />
      <rect x="22" y="54" width="56" height="42" rx="4" fill="#E8F0EC" {...stroke} />
      <circle cx="94" cy="64" r="5" {...stroke} />
      <line x1="88" y1="80" x2="100" y2="80" {...stroke} />
      <line x1="88" y1="90" x2="100" y2="90" {...stroke} />
      <path d="M40 30 q4 -8 0 -14 M56 30 q4 -8 0 -14" {...stroke} stroke="#A64B26" />
    </g>
  ),
};
