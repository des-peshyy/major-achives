import { listFilterOptions, listShoes } from "@/services/shoe.service";
import { ShoeGrid } from "@/components/shoe/ShoeGrid";
import { Filters } from "@/components/shoe/Filters";

type SearchParams = {
  gender?: string;
  color?: string;
  fastening?: string;
  size?: string;
};

export default async function Page({
  searchParams,
}: {
  searchParams: Promise<SearchParams>;
}) {
  const params = await searchParams;
  const gender = params.gender === "BOYS" || params.gender === "GIRLS" ? params.gender : undefined;
  const fastening =
    params.fastening === "VELCRO" || params.fastening === "LACE" || params.fastening === "BUCKLE"
      ? params.fastening
      : undefined;
  const sizeValue = Number(params.size);
  const size = Number.isInteger(sizeValue) && sizeValue > 0 ? sizeValue : undefined;

  const [shoes, options] = await Promise.all([
    listShoes({ gender, color: params.color, fastening, size }),
    listFilterOptions(),
  ]);

  return (
    <main>
      <section className="store-hero">
        <div className="store-hero-inner">
          <div className="store-hero-copy">
            <p className="eyebrow">READY FOR EVERY SCHOOL DAY</p>
            <h1>Little feet.<br /><span>Big school days.</span></h1>
            <p className="hero-description">
              Comfortable, durable school shoes made for every step, sprint and adventure.
            </p>
            <a href="#shop" className="primary-link">Explore the collection <span aria-hidden="true">→</span></a>
            <div className="hero-trust">
              <span><b>✓</b> Everyday comfort</span>
              <span><b>✓</b> Easy WhatsApp ordering</span>
            </div>
          </div>
          <div className="hero-art" aria-label="School shoes illustration">
            <span className="hero-sparkle sparkle-one">✦</span>
            <span className="hero-sparkle sparkle-two">✳</span>
            <div className="hero-circle">
              <div className="hero-shoe">👞</div>
              <span className="hero-sticker">MADE FOR<br />LITTLE MOVERS</span>
            </div>
            <div className="hero-caption">Comfort that keeps up.</div>
          </div>
        </div>
      </section>

      <section className="shop-section" id="shop">
        <div className="shop-heading">
          <div>
            <p className="eyebrow">THE CRAB KIDS COLLECTION</p>
            <h2>Find their next favourite pair</h2>
            <p>School-ready styles, selected for growing feet.</p>
          </div>
          <span className="product-count">{shoes.length} {shoes.length === 1 ? "style" : "styles"}</span>
        </div>

        <Filters options={options} />
        <ShoeGrid shoes={shoes} />
      </section>
    </main>
  );
}
