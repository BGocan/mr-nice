import Link from "next/link";
import { ProductCard } from "@/components/ProductCard";
import { ALL_CATEGORIES, CATEGORY_LABELS, listProducts, type Category } from "@/lib/catalogue";

export const dynamic = "force-dynamic";

export default async function Home({ searchParams }: { searchParams: Promise<{ category?: string }> }) {
  const { category } = await searchParams;
  const active = ALL_CATEGORIES.includes(category as Category) ? (category as Category) : undefined;
  const products = listProducts().filter((p) => !active || p.category === active);

  return (
    <>
      <section className="hero">
        <h1>The list price. Nothing added.</h1>
        <p>
          Fridges, washing machines, TVs and home appliances at the same price as the high street, with finance that costs you
          nothing extra from us.
        </p>
        <ul className="promises">
          <li>£0 markup</li>
          <li>£0 fees</li>
          <li>£0 finance commission</li>
        </ul>
      </section>

      <nav className="filters" aria-label="Categories">
        <Link href="/" className={!active ? "chip active" : "chip"}>
          All
        </Link>
        {ALL_CATEGORIES.map((c) => (
          <Link key={c} href={`/?category=${c}`} className={active === c ? "chip active" : "chip"}>
            {CATEGORY_LABELS[c]}
          </Link>
        ))}
      </nav>

      <section className="grid">
        {products.map((p) => (
          <ProductCard key={p.sku} product={p} />
        ))}
      </section>
    </>
  );
}
