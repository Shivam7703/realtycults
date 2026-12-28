"use client";
import React from "react";
import { MotionConfig, motion, type Variants } from "framer-motion";
import { Mail, MapPin, Phone } from "lucide-react";
import ContactForm from "../contact/form";
// Change this path if ContactForm lives in another folder

/* ------------------------------------------------------------------ */
/*  Content (edit contact details here)                                */
/* ------------------------------------------------------------------ */
const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

interface ContactEntry {
  display: string;
  href?: string;
  external?: boolean;
}

interface ContactItem {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  entries: ContactEntry[];
}

const ADDRESS_DISPLAY =
  "C-26, 3rd Floor, Amar Colony, Market, Lajpat Nagar 4, New Delhi, Delhi 110024";
const ADDRESS_URL =
  "https://www.google.com/maps/place/Realtycults/@28.5625751,77.2442631,17z/data=!3m1!4b1!4m6!3m5!1s0x390ce33b2b9969c9:0x6e85128f44f6356b!8m2!3d28.5625751!4d77.2442631!16s%2Fg%2F11zzpq00yt?entry=ttu&g_ep=EgoyMDI2MTExOC4xIKXMDSoASAFQAw%3D%3D";

const contactItems: ContactItem[] = [
  {
    icon: Phone,
    label: "Call us",
    entries: [
      { display: "(+91) 9205999692", href: "tel:+919205999692" },
      { display: "(+91) 9205999691", href: "tel:+919205999691" },
    ],
  },
  {
    icon: Mail,
    label: "Email us",
    entries: [
      { display: "Info@realtycults.com", href: "mailto:Info@realtycults.com" },
      { display: "Realtycults@gmail.com", href: "mailto:Realtycults@gmail.com" },
    ],
  },
  {
    icon: MapPin,
    label: "Visit us",
    entries: [{ display: ADDRESS_DISPLAY, href: ADDRESS_URL, external: true }],
  },
];

const headingWords: { text: string; accent?: boolean }[] = [
  { text: "Let’s" },
  { text: "Find" },
  { text: "The" },
  { text: "Right", accent: true },
  { text: "Property", accent: true },
  { text: "For" },
  { text: "Your" },
  { text: "Goals" },
];

/* ------------------------------------------------------------------ */
/*  Motion                                                             */
/* ------------------------------------------------------------------ */
const headingGroup: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.07 } },
};

const wordReveal: Variants = {
  hidden: { y: "115%" },
  show: { y: "0%", transition: { duration: 0.9, ease: EASE } },
};

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE } },
};

const leftGroup: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.1 } },
};

/* Left column row: icon circle turns amber on hover */
const ContactRow: React.FC<{ item: ContactItem }> = ({ item }) => {
  const Icon = item.icon;

  return (
    <motion.li
      variants={fadeUp}
      className="group flex items-start gap-4 border-t border-neutral-200 py-5"
    >
      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-white text-amber-600 transition-all duration-500 group-hover:scale-105 group-hover:bg-amber-600 group-hover:text-white">
        <Icon className="h-5 w-5" />
      </span>
      <span className="min-w-0 flex-1">
        <span className="block text-xs font-semibold uppercase tracking-wider text-neutral-500">
          {item.label}
        </span>
        <span className="mt-1 flex flex-col gap-1">
          {item.entries.map((entry) =>
            entry.href ? (
              <a
                key={entry.display}
                href={entry.href}
                target={entry.external ? "_blank" : undefined}
                rel={entry.external ? "noopener noreferrer" : undefined}
                className="break-words text-[15px] font-semibold leading-snug text-neutral-900 transition-colors duration-300 hover:text-amber-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-600"
              >
                {entry.display}
              </a>
            ) : (
              <span
                key={entry.display}
                className="break-words text-[15px] font-semibold leading-snug text-neutral-900"
              >
                {entry.display}
              </span>
            ),
          )}
        </span>
      </span>
    </motion.li>
  );
};

const Contact: React.FC = () => {
  return (
    <MotionConfig reducedMotion="user">
      {/* id matches the Banner's "Take Counsel" button (#contact) */}
      <section
        id="contact"
        aria-labelledby="contact-title"
        className="relative scroll-mt-20 overflow-hidden bg-neutral-100 py-24 lg:py-32"
      >
        <div className="mx-auto grid max-w-375 items-start gap-14 px-6 lg:grid-cols-[5fr_6fr] lg:gap-20 lg:px-14">
          {/* ---------- Left: contact details ---------- */}
          <motion.div
            variants={leftGroup}
            initial="hidden"
            whileInView="show"
            viewport={{ once: true, amount: 0.25 }}
            className="relative"
          >
            <motion.span
              variants={fadeUp}
              className="inline-flex items-center gap-2 rounded-full border border-neutral-200 bg-white/80 px-3.5 py-1.5 text-[10px] font-bold uppercase tracking-wider text-neutral-800"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-amber-600" />
              Contact us
            </motion.span>

            <motion.h2
              id="contact-title"
              variants={headingGroup}
              className="mt-7 max-w-[560px] font-heading text-[40px] font-bold leading-[1.05] tracking-[-0.02em] text-neutral-900 sm:text-5xl lg:text-[60px]"
            >
              {headingWords.map((w, i) => (
                <React.Fragment key={`${w.text}-${i}`}>
                  {/* Extra padding keeps descenders (g, y, p) from being clipped by the mask */}
                  <span className="inline-block overflow-hidden align-bottom -mt-[0.1em] pt-[0.1em] -mb-[0.22em] pb-[0.22em]">
                    <motion.span
                      variants={wordReveal}
                      className={`inline-block ${w.accent ? "text-amber-600" : ""}`}
                    >
                      {w.text}
                    </motion.span>
                  </span>
                  {i < headingWords.length - 1 && " "}
                </React.Fragment>
              ))}
            </motion.h2>

            <motion.p
              variants={fadeUp}
              className="mt-8 max-w-[460px] text-[15px] leading-relaxed text-neutral-600"
            >
              Looking for residential plots, agricultural land or real estate investment
              opportunities? Connect with our team to discuss your requirements, understand
              available options and take the next step towards your property goals.
            </motion.p>

            <ul className="mt-10 max-w-[520px] border-b border-neutral-200">
              {contactItems.map((item) => (
                <ContactRow key={item.label} item={item} />
              ))}
            </ul>
          </motion.div>

          {/* ---------- Right: shared form (brings its own white card) ---------- */}
            <motion.div
              variants={fadeUp}
              initial="hidden"
              whileInView="show"
              viewport={{ once: true, amount: 0.15 }}
            >
              <ContactForm className="h-full rounded-[28px] bg-white p-6 shadow-[0_40px_80px_-50px_rgba(0,0,0,0.25)] sm:p-8 lg:p-10" />
            </motion.div>
        </div>
      </section>
    </MotionConfig>
  );
};

export default Contact;