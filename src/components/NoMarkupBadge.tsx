import Link from "next/link";

export function NoMarkupBadge() {
  return (
    <Link href="/how-we-make-money" className="badge badge-clay">
      £0 markup
    </Link>
  );
}
