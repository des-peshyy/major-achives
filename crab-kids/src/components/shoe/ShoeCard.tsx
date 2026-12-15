import Image from "next/image";
import Link from "next/link";
import { formatPrice } from "@/lib/format";
import type { listShoes } from "@/services/shoe.service";

type Shoe = Awaited<ReturnType<typeof listShoes>>[number];

export function ShoeCard({ shoe }: { shoe: Shoe }) {
  const available = shoe.variants.filter((variant) => variant.inStock).length;
  return (
    <article className="shoe-card">
      <Link href={`/shoes/${shoe.slug}`} className="shoe-card-image">
        {shoe.images[0] ? (
          <Image
            src={shoe.images[0]}
            alt={shoe.name}
            fill
            sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
            className="object-cover"
          />
        ) : (
          <div className="shoe-image-placeholder" aria-label="Product image coming soon">
            <span aria-hidden="true">👞</span>
            <small>CRAB KIDS</small>
          </div>
        )}
        {available === 0 ? <span className="sold-out-tag">Out of stock</span> : <span className="available-tag">SCHOOL READY</span>}
      </Link>
      <div className="shoe-card-info">
        <div className="shoe-card-meta"><span>{shoe.color}</span><span>{shoe.gender === "BOYS" ? "Boys" : "Girls"}</span></div>
        <h3><Link href={`/shoes/${shoe.slug}`}>{shoe.name}</Link></h3>
        <div className="shoe-card-bottom">
          <strong>{formatPrice(shoe.price)}</strong>
          <Link href={`/shoes/${shoe.slug}`} className="card-arrow" aria-label={`View ${shoe.name}`}>↗</Link>
        </div>
        <p className="card-size-note">
          {available ? `${available} sizes available` : "Ask us about availability"}
        </p>
      </div>
    </article>
  );
}
