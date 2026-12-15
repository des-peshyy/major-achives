"use client";

import { toggleVariantStock } from "@/app/admin/shoes/actions";

type Variant = {
  id: string;
  size: number;
  inStock: boolean;
};

export function QuickStockButtons({ variants }: { variants: Variant[] }) {
  if (!variants.length) {
    return <span className="text-sm text-gray-500">No sizes</span>;
  }

  return (
    <div className="flex max-w-64 flex-wrap gap-2">
      {variants.map((variant) => (
        <form action={toggleVariantStock} key={variant.id}>
          <input type="hidden" name="variantId" value={variant.id} />
          <input type="hidden" name="inStock" value={String(variant.inStock)} />
          <button
            type="submit"
            aria-label={`Set EU size ${variant.size} ${variant.inStock ? "out of stock" : "in stock"}`}
            title={`EU ${variant.size}: ${variant.inStock ? "In stock" : "Out of stock"}`}
            className={
              variant.inStock
                ? "min-h-11 min-w-11 rounded-md border border-green-700 bg-green-50 px-3 py-2 text-sm font-semibold text-green-800 hover:bg-green-100 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-700"
                : "min-h-11 min-w-11 rounded-md border border-gray-300 bg-white px-3 py-2 text-sm font-semibold text-gray-600 hover:bg-gray-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-600"
            }
          >
            {variant.size}
          </button>
        </form>
      ))}
    </div>
  );
}
