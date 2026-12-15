"use client";

import React, { useEffect, useRef, useState } from "react";
import type { Swiper as SwiperType } from "swiper";
import {
  AnimatePresence,
  animate,
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
  type Variants,
} from "framer-motion";
import { Swiper, SwiperSlide } from "swiper/react";
import { EffectFade } from "swiper/modules";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import Image, { type StaticImageData } from "next/image";

import "swiper/css";
import "swiper/css/effect-fade";
import { banner1, banner2, banner3 } from "@/assets";

const MotionImage = motion.create(Image);

const AUTOPLAY_MS = 6500;
const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface Slide {
  id: number;
  label: string;
  lines: string[];
  description: string;
  image: StaticImageData;
  stat: { value: number; label: string };
}

const slides: Slide[] = [
  {
    id: 1,
    label: "Fast and reliable",
    lines: ["Creating Spaces That Feel Like Home"],
    description:
      "From residential properties to commercial spaces, we help you find the right property to match your needs, preferences and future plans.",
    image: banner3,
    stat: { value: 260, label: "Successful Projects And Counting" },
  },
  {
    id: 2,
    label: "Best Property",
    lines: ["Discover Properties With Potential"],
    description:
      "We focus on identifying suitable residential plots, agricultural land and investment opportunities through clear information and personalised guidance.",
    image: banner2,
    stat: { value: 18, label: "Design Awards Won" },
  },
  {
    id: 3,
    label: "Timeless luxury",
    lines: ["Making Property Decisions Simpler"],
    description:
      "Whether you are buying, selling or investing, we provide assistance at every step to help you make informed and confident property decisions.",
    image: banner1,
    stat: { value: 12, label: "Years Of Studio Experience" },
  },
];

const specs = ["Tech Specifications", "Design Project", "3D Visualisation"];

/* ------------------------------------------------------------------ */
/*  Motion variants (one orchestrated sequence per slide change)       */
/* ------------------------------------------------------------------ */
const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.11, delayChildren: 0.25 } },
  exit: { transition: { staggerChildren: 0.04, staggerDirection: -1 } },
};

const maskLine: Variants = {
  hidden: { y: "115%" },
  show: { y: "0%", transition: { duration: 1, ease: EASE } },
  exit: { y: "-115%", transition: { duration: 0.5, ease: EASE } },
};

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 26 },
  show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE } },
  exit: { opacity: 0, y: -12, transition: { duration: 0.3 } },
};

/* ------------------------------------------------------------------ */
/*  Small pieces                                                       */
/* ------------------------------------------------------------------ */
function CounselButton(): React.JSX.Element {
  return (
    <a
      href="#contact"
      className="group relative inline-flex items-center gap-3 overflow-hidden rounded-full border border-white/40 py-1.5 pl-6 pr-1.5 text-[13px] font-semibold text-white transition-colors duration-500 hover:border-amber-600 focus-visible:outline focus-visible:outline-offset-2 focus-visible:outline-white"
    >
      <span className="absolute inset-0 origin-left scale-x-0 bg-amber-600/15 transition-transform duration-500 ease-out group-hover:scale-x-100" />
      <span className="relative">Take Counsel</span>
      <span className="relative flex h-9 w-9 items-center justify-center rounded-full bg-amber-600 text-white transition-transform duration-500 group-hover:rotate-45 group-hover:scale-110">
        <ArrowUpRight className="h-4 w-4" />
      </span>
    </a>
  );
}

function CountUp({ to, play }: { to: number; play: boolean }) {
  const [n, setN] = useState(0);

  useEffect(() => {
    if (!play) {
      setN(to);
      return;
    }

    setN(0);
    const controls = animate(0, to, {
      duration: 1.8,
      delay: 0.7,
      ease: "easeOut",
      onUpdate: (v) => setN(Math.round(v)),
    });

    return () => controls.stop();
  }, [to, play]);

  return <>{n}+</>;
}

/* ------------------------------------------------------------------ */
/*  Banner                                                             */
/* ------------------------------------------------------------------ */
const Banner: React.FC = () => {
  const [active, setActive] = useState(0);
  const swiperRef = useRef<SwiperType | null>(null);
  const reduce = useReducedMotion();

  const slide = slides[active];
  const next = slides[(active + 1) % slides.length];

  useEffect(() => {
    if (reduce) return;
    const t = window.setTimeout(() => {
      swiperRef.current?.slideNext();
    }, AUTOPLAY_MS);

    return () => window.clearTimeout(t);
  }, [active, reduce]);

  /* Mouse parallax on the background (desktop only, off if reduced motion) */
  const mx = useMotionValue(0);
  const my = useMotionValue(0);
  const sx = useSpring(mx, { stiffness: 50, damping: 20 });
  const sy = useSpring(my, { stiffness: 50, damping: 20 });
  const bgX = useTransform(sx, [-0.5, 0.5], [18, -18]);
  const bgY = useTransform(sy, [-0.5, 0.5], [12, -12]);

  const onMove = (e: React.MouseEvent<HTMLElement>) => {
    if (reduce) return;
    const r = e.currentTarget.getBoundingClientRect();
    mx.set((e.clientX - r.left) / r.width - 0.5);
    my.set((e.clientY - r.top) / r.height - 0.5);
  };

  return (
    <section
      onMouseMove={onMove}
      className="relative h-screen min-h-[640px] w-full overflow-hidden bg-neutral-950 text-white"
    >
      {/* ---------- Background slider ---------- */}
    {/* ---------- Background slider ---------- */}
      <motion.div
        style={{ x: bgX, y: bgY }}
        className="pointer-events-none absolute -inset-6 z-0 will-change-transform"
      >
        <Swiper
          modules={[EffectFade]}
          effect="fade"
          fadeEffect={{ crossFade: true }}
          loop
          speed={1400}
          allowTouchMove
          onSwiper={(s) => {
            swiperRef.current = s;
          }}
          onSlideChange={(s) => setActive(s.realIndex)}
          className="h-full w-full"
        >
          {slides.map((s) => (
            <SwiperSlide key={s.id} className="relative h-full w-full overflow-hidden">
              {({ isActive }) => (
                <MotionImage
                  src={s.image}
                  alt={s.lines.join(" ")}
                  fill
                  priority={s.id === 1}
                  sizes="100vw"
                  className="object-cover"
                  initial={false}
                  animate={{ scale: reduce ? 1.05 : isActive ? 1.04 : 1.16 }}
                  transition={{
                    duration: isActive ? AUTOPLAY_MS / 1000 + 1.5 : 1.4,
                    ease: "easeOut",
                  }}
                />
              )}
            </SwiperSlide>
          ))}
        </Swiper>
      </motion.div>

      {/* Overlays: z-10 taaki slider ke upar turant aur hamesha visible rahein */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 bg-linear-to-r from-black/50 via-black/25 to-black/10"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-10 bg-linear-to-t from-black/65 via-transparent to-black/50"
      />
      {/* Overlays: left-weighted for text contrast, bottom for the cards, top for the nav */}
      <div className=" absolute inset-0 bg-linear-to-r from-black/70 via-black/25 to-black/10" />
      <div className=" absolute inset-0 bg-linear-to-t from-black/60 via-transparent to-black/50" />

      {/* ---------- Main content ---------- */}
      <div className="relative z-20 mx-auto flex h-full max-w-375 flex-col justify-center px-6 lg:px-14">
        <AnimatePresence mode="wait">
          <motion.div
            key={slide.id}
            variants={container}
            initial="hidden"
            animate="show"
            exit="exit"
            className="max-w-250"
          >
            <motion.div variants={fadeUp} className="mb-5 flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-amber-600" />
              <span className="text-[11px] font-semibold text-white/90">{slide.label}</span>
            </motion.div>

            <h1 className="text-[44px] font-bold leading-[1.02] tracking-[-0.03em] sm:text-7xl lg:text-[104px]">
              {slide.lines.map((line) => (
                <span
                  key={line}
                  className="-mt-[0.1em] -mb-[0.22em] block overflow-hidden pt-[0.1em] pb-[0.22em]"
                >
                  <motion.span variants={maskLine} className="block">
                    {line}
                  </motion.span>
                </span>
              ))}
            </h1>

            <motion.p
              variants={fadeUp}
              className="mt-8 max-w-[440px] text-[15px] leading-relaxed text-white/85"
            >
              {slide.description}
            </motion.p>

            <motion.div variants={fadeUp} className="mt-8">
              <CounselButton />
            </motion.div>
          </motion.div>
        </AnimatePresence>
      </div>

      {/* ---------- Right: glass stat card + next-slide preview ---------- */}
      <div className="absolute bottom-14 right-6 z-30 hidden items-end gap-5 lg:right-14 lg:flex">
        <motion.div
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.9, ease: EASE }}
          whileHover={reduce ? undefined : { y: -8 }}
          className="group relative flex h-[180px] w-[170px] flex-col justify-between overflow-hidden rounded-[26px] border border-white/15 bg-gradient-to-b from-white/10 via-black/40 to-black/70 p-5 backdrop-blur-xl transition-colors duration-500 hover:border-amber-600/60"
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute -right-10 -top-10 h-28 w-28 rounded-full bg-amber-600 opacity-0 blur-2xl transition-opacity duration-700 group-hover:opacity-40"
          />
          <div>
            <p className="relative text-[34px] font-bold leading-none tracking-tight">
              <CountUp key={slide.id} to={slide.stat.value} play={!reduce} />
            </p>
            <p className="relative mt-3 text-[12px] leading-snug text-white/80">
              {slide.stat.label}
            </p>
          </div>
          <ul className="relative space-y-0.5 text-[11px] font-semibold">
            {specs.map((s) => (
              <li key={s} className="transition-transform duration-300 hover:translate-x-1">
                {s}
              </li>
            ))}
          </ul>
        </motion.div>

        <motion.button
          type="button"
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 1.05, ease: EASE }}
          onClick={() => swiperRef.current?.slideNext()}
          aria-label={`Show next slide: ${next.lines.join(" ")}`}
          className="group relative h-[180px] w-[170px] overflow-hidden rounded-[26px] border border-white/20 shadow-2xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          <AnimatePresence mode="popLayout">
            <MotionImage
              key={next.id}
              src={next.image}
              alt={next.lines.join(" ")}
              fill
              sizes="170px"
              initial={{ opacity: 0, scale: 1.15 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.9, ease: EASE }}
              className="object-cover transition-transform duration-700 group-hover:scale-110"
            />
          </AnimatePresence>
          <span className="pointer-events-none absolute inset-0 bg-black/10 transition-colors duration-500 group-hover:bg-black/40" />
          <span className="pointer-events-none absolute right-3 top-3 flex h-9 w-9 scale-50 items-center justify-center rounded-full bg-amber-600 text-neutral-950 opacity-0 transition-all duration-500 group-hover:scale-100 group-hover:opacity-100">
            <ArrowUpRight className="h-4 w-4" />
          </span>
        </motion.button>
      </div>

      {/* ---------- Progress (restarts on every slide) ---------- */}
      <div className="absolute bottom-14 left-6 z-30 hidden items-center gap-3 sm:flex lg:left-14">
        {slides.map((s, i) => (
          <button
            key={s.id}
            type="button"
            onClick={() => swiperRef.current?.slideToLoop(i)}
            aria-label={`Go to slide ${i + 1}`}
            className="group relative h-6 w-14 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
          >
            <span className="absolute left-0 right-0 top-1/2 h-[2px] -translate-y-1/2 overflow-hidden rounded bg-white/25 transition-all duration-300 group-hover:h-[4px]">
              {i === active && (
                <motion.span
                  key={`bar-${active}`}
                  className="absolute inset-0 origin-left bg-amber-600"
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: 1 }}
                  transition={{ duration: AUTOPLAY_MS / 1000, ease: "linear" }}
                />
              )}
              {i < active && <span className="absolute inset-0 bg-amber-600" />}
            </span>
          </button>
        ))}
      </div>

      {/* ---------- Scroll button ---------- */}
      <div className="absolute bottom-10 left-1/2 z-30 -translate-x-1/2">
        <motion.a
          href="#next-section"
          aria-label="Scroll to next section"
          initial={{ opacity: 0, scale: 0.6 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, delay: 1.3, ease: EASE }}
          className="group relative flex h-11 w-11 items-center justify-center rounded-full bg-white text-amber-600 shadow-xl transition-colors duration-500 hover:bg-amber-600 hover:text-white"
        >
          <span className="pointer-events-none absolute inset-0 animate-ping rounded-full bg-white/30 [animation-duration:2.6s]" />
          <motion.span
            animate={reduce ? undefined : { y: [0, 4, 0] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
          >
            <ArrowDown className="h-4 w-4" />
          </motion.span>
        </motion.a>
      </div>
    </section>
  );
};

export default Banner;