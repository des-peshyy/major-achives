import Link from "next/link";
import type { listShoes } from "@/services/shoe.service";
import { ShoeCard } from "@/components/shoe/ShoeCard";

type Shoes = Awaited<ReturnType<typeof listShoes>>;

export function ShoeGrid({ shoes }: { shoes: Shoes }) {
  if (!shoes.length) {
    return (
      <div className="empty-products">
        <span aria-hidden="true">👟</span>
        <h3>No shoes match those filters</h3>
        <p>Try a different size or clear the filters to see all available styles.</p>
        <Link href="/" className="secondary-link">Show all shoes</Link>
      </div>
    );
  }

  return (
    <div className="shoe-grid">
      {shoes.map((shoe) => <ShoeCard key={shoe.id} shoe={shoe} />)}
    </div>
  );
}
