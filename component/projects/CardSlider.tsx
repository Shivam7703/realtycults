// Path: component/projects/CardSlider.tsx

"use client";

import { useState } from "react";

type Props = {
  images: string[];
  title: string;
};

export default function CardSlider({ images, title }: Props) {
  const [i, setI] = useState<number>(0);

  if (images.length === 0) {
    return <div className="flex aspect-[4/3] items-center justify-center bg-gray-100 text-sm text-gray-400">No photo</div>;
  }

  const prev = (): void => setI((x) => (x - 1 + images.length) % images.length);
  const next = (): void => setI((x) => (x + 1) % images.length);

  return (
    <div className="relative aspect-[4/3] overflow-hidden bg-gray-100">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={images[i]} alt={`${title} - photo ${i + 1}`} className="h-full w-full object-cover" />

      {images.length > 1 && (
        <>
          <button
            type="button"
            onClick={prev}
            aria-label="Previous photo"
            className="absolute left-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 text-gray-800 shadow hover:bg-white"
          >
            ‹
          </button>
          <button
            type="button"
            onClick={next}
            aria-label="Next photo"
            className="absolute right-2 top-1/2 flex h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full bg-white/85 text-gray-800 shadow hover:bg-white"
          >
            ›
          </button>
          <div className="absolute bottom-2 left-0 right-0 flex justify-center gap-1.5">
            {images.map((src, idx) => (
              <span
                key={src}
                className={`h-1.5 w-1.5 rounded-full ${idx === i ? "bg-white" : "bg-white/50"}`}
              />
            ))}
          </div>
        </>
      )}
    </div>
  );
}
