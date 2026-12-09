
"use client";

import { useCallback, useEffect, useState } from "react";

type Props = {
  images: string[];
  title: string;
};

export default function ProjectGallery({ images, title }: Props) {
  const [active, setActive] = useState<number>(0);
  const [isOpen, setIsOpen] = useState(false);

  const closeLightbox = useCallback(() => setIsOpen(false), []);

  const showNext = useCallback(() => {
    setActive((prev) => (prev + 1) % images.length);
  }, [images.length]);

  const showPrev = useCallback(() => {
    setActive((prev) => (prev - 1 + images.length) % images.length);
  }, [images.length]);

  useEffect(() => {
    if (!isOpen) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeLightbox();
      if (e.key === "ArrowRight") showNext();
      if (e.key === "ArrowLeft") showPrev();
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen, closeLightbox, showNext, showPrev]);

  if (images.length === 0) return null;

  return (
    <>
      {/* Main Gallery */}
      <div className="group">
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          className="relative block w-full cursor-zoom-in overflow-hidden rounded-2xl bg-gray-100 shadow-md"
          aria-label="Open project image gallery"
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={images[active]}
            alt={`${title} - image ${active + 1}`}
            className="aspect-16/10 w-full object-cover transition duration-700 group-hover:scale-[1.02]"
          />

          <div className="absolute inset-0 flex items-center justify-center bg-black/0 transition duration-300 group-hover:bg-black/20">
            <span className="translate-y-3 rounded-full bg-white/95 px-5 py-2.5 text-sm font-semibold text-gray-900 opacity-0 shadow-lg transition duration-300 group-hover:translate-y-0 group-hover:opacity-100">
              ↗ View Gallery
            </span>
          </div>

          <span className="absolute bottom-4 right-4 rounded-full bg-black/60 px-3 py-1.5 text-xs font-medium text-white backdrop-blur-md">
            {active + 1} / {images.length} Photos
          </span>
        </button>

        {/* Thumbnails */}
        {images.length > 1 && (
          <div className="mt-4 grid grid-cols-4 gap-3 sm:grid-cols-5">
            {images.map((src, i) => (
              <button
                key={`${src}-${i}`}
                type="button"
                onClick={() => setActive(i)}
                aria-label={`View image ${i + 1}`}
                aria-pressed={i === active}
                className={`relative overflow-hidden rounded-xl border-2 transition-all duration-300 ${
                  i === active
                    ? "border-amber-500 shadow-md"
                    : "border-transparent opacity-65 hover:opacity-100"
                }`}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={src}
                  alt=""
                  className="aspect-4/3 w-full object-cover transition duration-300 hover:scale-110"
                />
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Lightbox */}
      {isOpen && (
        <div
          className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/95 p-3 backdrop-blur-md sm:p-6"
          onClick={closeLightbox}
          role="dialog"
          aria-modal="true"
          aria-label={`${title} image gallery`}
        >
          {/* Close Button */}
          <button
            type="button"
            onClick={closeLightbox}
            aria-label="Close gallery"
            className="absolute right-4 top-4 z-20 flex h-11 w-11 items-center justify-center rounded-full border border-white/20 bg-white/10 text-2xl text-white transition hover:rotate-90 hover:bg-white/20"
          >
            &times;
          </button>

          {/* Gallery Content */}
          <div
            className="flex w-full max-w-6xl flex-col items-center"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Header */}
            <div className="mb-4 flex w-full items-center justify-between px-1 text-white">
              <div>
                <h3 className="text-base font-semibold sm:text-lg">
                  {title}
                </h3>
                <p className="mt-1 text-xs text-gray-400">
                  Project Gallery
                </p>
              </div>

              <span className="rounded-full border border-white/20 bg-white/10 px-4 py-2 text-sm text-gray-200">
                {active + 1} / {images.length}
              </span>
            </div>

            {/* Main Image */}
            <div className="relative flex h-[60vh] w-full items-center justify-center sm:h-[68vh]">
              {images.length > 1 && (
                <button
                  type="button"
                  onClick={showPrev}
                  aria-label="Previous image"
                  className="absolute left-1 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/50 text-2xl text-white transition hover:bg-amber-500 sm:left-3 sm:h-12 sm:w-12"
                >
                  &#8249;
                </button>
              )}

              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                key={images[active]}
                src={images[active]}
                alt={`${title} - image ${active + 1}`}
                className="max-h-full max-w-[85%] rounded-xl object-contain shadow-2xl"
              />

              {images.length > 1 && (
                <button
                  type="button"
                  onClick={showNext}
                  aria-label="Next image"
                  className="absolute right-1 z-10 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/50 text-2xl text-white transition hover:bg-amber-500 sm:right-3 sm:h-12 sm:w-12"
                >
                  &#8250;
                </button>
              )}
            </div>

            {/* Bottom Thumbnails */}
            {images.length > 1 && (
              <div className="mt-5 flex max-w-full gap-2 overflow-x-auto px-1 pb-2">
                {images.map((src, i) => (
                  <button
                    key={`${src}-${i}`}
                    type="button"
                    onClick={() => setActive(i)}
                    aria-label={`Go to image ${i + 1}`}
                    aria-pressed={i === active}
                    className={`h-16 w-20 shrink-0 overflow-hidden rounded-lg border-2 transition sm:h-20 sm:w-28 ${
                      i === active
                        ? "border-amber-500 opacity-100"
                        : "border-transparent opacity-50 hover:opacity-100"
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={src}
                      alt=""
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}

            <p className="mt-3 text-xs text-gray-500">
              Use ← → keys to navigate · ESC to close
            </p>
          </div>
        </div>
      )}
    </>
  );
}
