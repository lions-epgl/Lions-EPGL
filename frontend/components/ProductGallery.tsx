"use client";

import { useState } from "react";

export function ProductGallery({
  mainImage,
  gallery,
  productName,
}: {
  mainImage: string;
  gallery: Array<{ url: string }>;
  productName: string;
}) {
  const images = [mainImage, ...gallery.map((g) => g.url)].filter(
    (url, idx, arr) => Boolean(url) && arr.indexOf(url) === idx
  );
  const [selected, setSelected] = useState(images[0] || mainImage);

  return (
    <div className="space-y-3">
      <div className="aspect-[4/3] rounded-2xl border border-slate-200 bg-slate-50 overflow-hidden flex items-center justify-center p-4">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={selected}
          alt={productName}
          className="h-full w-full object-contain"
        />
      </div>
      {images.length > 1 && (
        <div className="flex gap-2.5 overflow-x-auto pb-1">
          {images.map((url, i) => (
            <button
              key={i}
              type="button"
              onClick={() => setSelected(url)}
              className={`h-16 w-20 shrink-0 rounded-xl border-2 bg-white p-1 overflow-hidden transition-colors ${
                selected === url
                  ? "border-emerald-700"
                  : "border-slate-200 hover:border-emerald-400"
              }`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={url}
                alt={`${productName} view ${i + 1}`}
                className="h-full w-full object-contain"
              />
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
