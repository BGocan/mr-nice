import type { Metadata } from "next";
import { ProductCard } from "@/components/ProductCard";
import { ALL_CATEGORIES, CATEGORY_LABELS, filterProducts, listProducts, type Category, type EnergyRating, type ProductFilters } from "@/lib/catalogue";

export const metadata: Metadata = { title: "Shop appliances" };
export const dynamic = "force-dynamic";

type SP = Record<string, string | string[] | undefined>;
const arr = (v: string | string[] | undefined) => (v === undefined ? [] : Array.isArray(v) ? v : [v]);
const PRICE_CAPS = [200, 400, 600, 1000];

export default async function ShopPage({ searchParams }: { searchParams: Promise<SP> }) {
  const sp = await searchParams;
  const all = listProducts();
  const brands = [...new Set(all.map((p) => p.brand))].sort();
  const filters: ProductFilters = {
    categories: arr(sp.category).filter((c): c is Category => ALL_CATEGORIES.includes(c as Category)),
    brands: arr(sp.brand).filter((b) => brands.includes(b)),
    energy: arr(sp.energy).filter((e): e is EnergyRating => "ABCDEFG".includes(e) && e.length === 1),
    maxPrice: Number(sp.max) > 0 ? Number(sp.max) * 100 : undefined,
    sort: (["price-asc", "price-desc", "energy"] as const).find((s) => s === sp.sort),
  };
  const products = filterProducts(all, filters);
  const title = filters.categories?.length === 1 ? CATEGORY_LABELS[filters.categories[0]] : "All appliances";

  return (
    <div className="container section" style={{ paddingTop: 32 }}>
      <h1>{title}</h1>
      <div className="shop-layout">
        <form className="filters" method="get" action="/shop" aria-label="Filter products">
          <fieldset>
            <legend>Category</legend>
            {ALL_CATEGORIES.map((c) => (
              <label key={c} className="check">
                <input type="checkbox" name="category" value={c} defaultChecked={filters.categories?.includes(c)} />
                {CATEGORY_LABELS[c]}
              </label>
            ))}
          </fieldset>
          <fieldset>
            <legend>Brand</legend>
            {brands.map((b) => (
              <label key={b} className="check">
                <input type="checkbox" name="brand" value={b} defaultChecked={filters.brands?.includes(b)} />
                {b}
              </label>
            ))}
          </fieldset>
          <fieldset>
            <legend>Energy rating</legend>
            {(["A", "B", "C", "D", "E", "F", "G"] as const).map((e) => (
              <label key={e} className="check">
                <input type="checkbox" name="energy" value={e} defaultChecked={filters.energy?.includes(e)} />
                Class {e}
              </label>
            ))}
          </fieldset>
          <div className="field">
            <label htmlFor="max">Maximum price</label>
            <select id="max" name="max" defaultValue={sp.max ? String(sp.max) : ""}>
              <option value="">Any price</option>
              {PRICE_CAPS.map((c) => (
                <option key={c} value={c}>
                  Up to £{c}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="sort">Sort by</label>
            <select id="sort" name="sort" defaultValue={filters.sort ?? ""}>
              <option value="">Recommended</option>
              <option value="price-asc">Price: low to high</option>
              <option value="price-desc">Price: high to low</option>
              <option value="energy">Most energy efficient</option>
            </select>
          </div>
          <div className="btn-row">
            <button type="submit" className="btn btn-primary">
              Apply filters
            </button>
            <a href="/shop" className="btn btn-quiet">
              Clear
            </a>
          </div>
        </form>

        <div>
          <p className="muted" role="status">
            {products.length} {products.length === 1 ? "appliance" : "appliances"}
          </p>
          {products.length ? (
            <div className="grid">
              {products.map((p) => (
                <ProductCard key={p.sku} product={p} />
              ))}
            </div>
          ) : (
            <p>No appliances match those filters. Try removing one.</p>
          )}
        </div>
      </div>
    </div>
  );
}
