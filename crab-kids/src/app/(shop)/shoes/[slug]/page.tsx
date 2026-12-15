import { notFound } from "next/navigation";
import { getShoeBySlug } from "@/services/shoe.service";
import { formatPrice } from "@/lib/format";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ShoeOrderPanel } from "@/components/shoe/ShoeOrderPanel";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const shoe = await getShoeBySlug(slug);
  if (!shoe) return {};

  const firstImage = shoe.images[0];
  return {
    title: shoe.name,
    description: shoe.description ?? `${shoe.name} - school shoe available from Crab Kids.`,
    openGraph: {
      type: "website",
      title: shoe.name,
      description: shoe.description ?? `${shoe.name} - school shoe available from Crab Kids.`,
      images: firstImage ? [{ url: firstImage }] : undefined,
    },
  };
}

export default async function ShoePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const shoe = await getShoeBySlug(slug);
  if (!shoe) notFound();

  return (
    <main className="mx-auto w-full max-w-6xl px-5 py-9 sm:px-8 sm:py-14">
      <nav aria-label="Breadcrumb" className="mb-7 text-sm text-gray-500">
        <Link href="/" className="hover:text-green-800">Shop</Link>
        <span className="mx-2">/</span>
        <span className="text-gray-800">{shoe.name}</span>
      </nav>
      <div className="grid gap-9 md:grid-cols-2 md:gap-14">
        <div className="relative min-h-80 overflow-hidden rounded-xl bg-[#f1f3eb] md:min-h-[490px]">
          {shoe.images[0] ? (
            <Image
              src={shoe.images[0]}
              alt={shoe.name}
              fill
              priority
              sizes="(max-width: 768px) 100vw, 50vw"
              className="object-cover"
            />
          ) : (
            <div className="grid h-full min-h-80 place-content-center justify-items-center text-[#526c58] md:min-h-[490px]">
              <span className="text-8xl drop-shadow-lg" aria-hidden="true">👞</span>
              <span className="mt-4 text-xs font-bold tracking-[0.2em]">CRAB KIDS</span>
            </div>
          )}
        </div>
        <section className="py-2">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-green-800">
            {shoe.gender === "BOYS" ? "BOYS' SCHOOL SHOES" : "GIRLS' SCHOOL SHOES"}
          </p>
          <h1 className="mt-3 font-serif text-3xl font-bold leading-tight text-[#233d2e] sm:text-4xl">
            {shoe.name}
          </h1>
          <p className="mt-4 text-2xl font-bold text-[#244e35]">{formatPrice(shoe.price)}</p>
          {shoe.description ? (
            <p className="mt-5 leading-7 text-gray-600">{shoe.description}</p>
          ) : (
            <p className="mt-5 leading-7 text-gray-600">
              A school-day essential, made for comfort and built for busy little feet.
            </p>
          )}
          <div className="mt-6 flex flex-wrap gap-2">
            {[shoe.color, shoe.fastening.replace("_", " ").toLowerCase(), shoe.material]
              .filter(Boolean)
              .map((detail) => (
                <span key={detail} className="rounded-full border border-[#dfe8de] bg-[#f8faf6] px-3 py-1.5 text-xs font-medium capitalize text-gray-700">
                  {detail}
                </span>
              ))}
          </div>
          <ShoeOrderPanel shoeName={shoe.name} variants={shoe.variants} />
          {shoe.images.length > 1 ? (
            <div className="mt-5 grid grid-cols-4 gap-3">
              {shoe.images.slice(1).map((image, index) => (
                <div key={image} className="relative aspect-square overflow-hidden rounded-md bg-gray-100">
                  <Image src={image} alt={`${shoe.name} photo ${index + 2}`} fill sizes="100px" className="object-cover" />
                </div>
              ))}
            </div>
          ) : null}
        </section>
      </div>
    </main>
  );
}
