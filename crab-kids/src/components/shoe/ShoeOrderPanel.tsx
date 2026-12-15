"use client";

import { useState } from "react";
import { buildWhatsAppLink } from "@/lib/whatsapp";

type Variant = { size: number; inStock: boolean };

export function ShoeOrderPanel({
  shoeName,
  variants,
}: {
  shoeName: string;
  variants: Variant[];
}) {
  const [selectedSize, setSelectedSize] = useState<number | null>(null);
  const available = variants.filter((variant) => variant.inStock);

  if (!available.length) {
    return (
      <p className="mt-5 rounded-md bg-amber-50 p-4 text-sm text-amber-900">
        This style is currently out of stock. Contact us on WhatsApp to ask about availability.
      </p>
    );
  }

  return (
    <div className="mt-7">
      <h2 className="text-sm font-bold text-gray-800">Choose EU size</h2>
      <div className="mt-3 flex flex-wrap gap-2">
        {available.map((variant) => (
          <button
            type="button"
            key={variant.size}
            aria-pressed={selectedSize === variant.size}
            onClick={() => setSelectedSize(variant.size)}
            className={`min-h-11 min-w-11 rounded-md border px-3 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-green-700 ${
              selectedSize === variant.size
                ? "border-green-800 bg-green-800 text-white"
                : "border-gray-300 bg-white text-gray-800 hover:border-green-700"
            }`}
          >
            {variant.size}
          </button>
        ))}
      </div>
      <p className="mt-2 text-xs text-gray-600">Not sure about the size? See our size guide.</p>
      <a
        href={buildWhatsAppLink(shoeName, selectedSize ?? undefined)}
        target="_blank"
        rel="noopener noreferrer"
        aria-disabled={!selectedSize}
        onClick={(event) => {
          if (!selectedSize) event.preventDefault();
        }}
        className={`mt-5 inline-flex w-full items-center justify-center gap-2 rounded-md px-5 py-3 text-sm font-bold text-white transition-colors ${
          selectedSize ? "bg-green-700 hover:bg-green-800" : "cursor-not-allowed bg-gray-400"
        }`}
      >
        <span aria-hidden="true">◉</span>
        {selectedSize ? "Order this size on WhatsApp" : "Select a size to order"}
      </a>
    </div>
  );
}
