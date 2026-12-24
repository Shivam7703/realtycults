"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { MotionConfig, motion, type Variants } from "framer-motion";
import { ArrowUp, ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import { logo } from "@/assets";

/* ------------------------------------------------------------------ */
/*  Content (edit brand, links and contact details here)               */
/* ------------------------------------------------------------------ */
const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

const BRAND = "RealtyCults";

interface LinkItem {
    name: string;
    href: string;
}

interface ContactItem {
    display: string;
    href: string;
}

interface ApiOption {
    id: number | string;
    label: string;
}

interface ApiProjectItem {
    id: number | string;
    starting_price?: number | null;
    category?: ApiOption | null;
    sizes?: ApiOption[];
}

const quickLinks: LinkItem[] = [
    { name: "Home", href: "/" },
    { name: "About Us", href: "/about-us" },
    { name: "Projects", href: "/properties" },
    { name: "Blogs", href: "/blogs" },
    { name: "Contact Us", href: "/contact-us" },
];

const legalLinks: LinkItem[] = [{ name: "Privacy Policy", href: "/privacy-policy" }];

const PHONE: ContactItem[] = [
    { display: "(+91) 9205999692", href: "tel:+919205999692" },
    { display: "(+91) 9205999691", href: "tel:+919205999691" },
];

const EMAIL: ContactItem[] = [
    { display: "Info@realtycults.com", href: "mailto:Info@realtycults.com" },
    { display: "Realtycults@gmail.com", href: "mailto:Realtycults@gmail.com" },
];

const ADDRESS = {
    display: "C-26, 3rd Floor, Amar Colony, Market, Lajpat Nagar 4, New Delhi, Delhi 110024",
    href: "https://www.google.com/maps/place/Realtycults/data=!4m2!3m1!1s0x0:0x6e85128f44f6356b?sa=X&ved=1t:2428&ictx=111",
};

/* Replace each href with your real profile */
const socials: { name: string; href: string; icon: React.ReactNode }[] = [
    {
        name: "Instagram",
        href: "https://www.instagram.com/RealtyCults/",
        icon: (
            <>
                <rect x="3" y="3" width="18" height="18" rx="5" />
                <circle cx="12" cy="12" r="4" />
                <circle cx="17.5" cy="6.5" r="0.9" fill="currentColor" stroke="none" />
            </>
        ),
    },
    {
        name: "Facebook",
        href: "https://www.facebook.com/realtycults/",
        icon: <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />,
    },
    {
        name: "LinkedIn",
        href: "https://www.linkedin.com/",
        icon: (
            <>
                <rect x="3" y="9" width="4" height="12" />
                <circle cx="5" cy="5" r="2" />
                <path d="M10 9h4v2c.8-1.4 2.2-2.2 4-2.2 3 0 4 2 4 5V21h-4v-6c0-1.4-.6-2.3-2-2.3S14 13.6 14 15v6h-4V9Z" />
            </>
        ),
    },
    {
        name: "YouTube",
        href: "https://www.youtube.com/channel/UCWgtkO_1ct8eHYvBpOo_hHA",
        icon: (
            <>
                <rect x="2" y="5" width="20" height="14" rx="4" />
                <path d="m10 9 5 3-5 3V9Z" />
            </>
        ),
    },
];

/* ------------------------------------------------------------------ */
/*  Motion                                                             */
/* ------------------------------------------------------------------ */
const group: Variants = {
    hidden: {},
    show: { transition: { staggerChildren: 0.1 } },
};

const fadeUp: Variants = {
    hidden: { opacity: 0, y: 22 },
    show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: EASE } },
};

/* ------------------------------------------------------------------ */
/*  Pieces                                                             */
/* ------------------------------------------------------------------ */
const Logo: React.FC = () => (
    <Link href="/" className="" aria-label="RealtyCults home">
        <Image src={logo} alt="RealtyCults" className=" max-w-56 w-[70vw] object-contain" />
    </Link>
);

const ColumnTitle: React.FC<{ children: React.ReactNode }> = ({ children }) => (
    <h3 className="text-xs font-semibold uppercase tracking-[0.22em] text-amber-600">{children}</h3>
);

/* Link with an amber underline that grows from the left */
const FooterLink: React.FC<{ item: LinkItem }> = ({ item }) => (
    <Link
        href={item.href}
        className="group relative inline-block py-1 text-[14.5px] text-white/70 transition-all duration-300 hover:translate-x-1 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-600"
    >
        {item.name}
        <span className="absolute -bottom-0.5 left-0 h-px w-full origin-left scale-x-0 bg-amber-600 transition-transform duration-500 group-hover:scale-x-100" />
    </Link>
);

function buildFooterProjectLinks(rows: ApiProjectItem[]): LinkItem[] {
    const sizes = new Set<string>();
    const types = new Set<string>();
    const prices = new Set<string>();

    for (const row of rows) {
        if (types.size < 3 && row.category?.label?.trim()) {
            types.add(row.category.label.trim());
        }

        if (sizes.size < 3 && Array.isArray(row.sizes)) {
            for (const s of row.sizes) {
                if (sizes.size >= 2) break;
                if (s?.label?.trim()) sizes.add(s.label.trim());
            }
        }

        if (prices.size < 4 && typeof row.starting_price === "number" && row.starting_price > 0) {
            const label =
                row.starting_price < 5000000
                    ? `Under ₹${(row.starting_price / 100000).toFixed(0)} Lakhs`
                    : `₹${(row.starting_price / 100000).toFixed(0)} Lakhs+`;
            prices.add(label);
        }
    }

    const items: LinkItem[] = [
        ...Array.from(sizes).slice(0, 2).map((name) => ({ name, href: "/properties" })),
        ...Array.from(types).slice(0, 3).map((name) => ({ name, href: "/properties" })),
        ...Array.from(prices).slice(0, 2).map((name) => ({ name, href: "/properties" })),
    ];

    return items.length > 0 ? items : [{ name: "All Projects", href: "/properties" }];
}

const ContactLine: React.FC<{
    icon: React.ComponentType<{ className?: string }>;
    items: ContactItem[];
    external?: boolean;
}> = ({ icon: Icon, items, external }) => (
    <div className="group flex items-start gap-3">
        <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/15 text-amber-600 transition-all duration-500 group-hover:border-transparent group-hover:bg-amber-600 group-hover:text-white">
            <Icon className="h-4 w-4" />
        </span>
        <div className="flex flex-col gap-1 text-[14.5px] leading-snug text-white/70">
            {items.map((item) => (
                <a
                    key={item.href}
                    href={item.href}
                    target={external ? "_blank" : undefined}
                    rel={external ? "noopener noreferrer" : undefined}
                    className="transition-colors duration-300 hover:text-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-600"
                >
                    {item.display}
                </a>
            ))}
        </div>
    </div>
);

/* ------------------------------------------------------------------ */
/*  Footer                                                             */
/* ------------------------------------------------------------------ */
const Footer: React.FC = () => {
    const [projectLinks, setProjectLinks] = useState<LinkItem[]>([]);

useEffect(() => {
    let active = true;

    fetch("/api/projects", { cache: "no-store" })
        .then(async (res) => {
            const json = (await res.json()) as { data?: ApiProjectItem[] };
            if (!res.ok || !json.data) throw new Error("Failed to load footer project links");
            return json.data;
        })
        .then((rows) => {
            if (!active) return;
            setProjectLinks(buildFooterProjectLinks(rows));
        })
        .catch(() => {
            if (active) setProjectLinks([{ name: "All Projects", href: "/properties" }]);
        });

    return () => {
        active = false;
    };
}, []);

    const [year, setYear] = useState(2026);
    useEffect(() => {
        setYear(new Date().getFullYear());
    }, []);

    const toTop = () => window.scrollTo({ top: 0, behavior: "smooth" });

    return (
        <MotionConfig reducedMotion="user">
            <footer className="relative overflow-hidden bg-neutral-950 text-white" aria-label="Site footer">
                <div className="mx-auto max-w-[1500px] px-6 lg:px-14">
                    {/* ---------- CTA band ---------- */}
                    <motion.div
                        variants={group}
                        initial="hidden"
                        whileInView="show"
                        viewport={{ once: true, amount: 0.4 }}
                        className="flex flex-col gap-8 border-b border-white/10 py-16 lg:flex-row lg:items-end lg:justify-between lg:py-20"
                    >
                        <div>
                            <motion.p
                                variants={fadeUp}
                                className="text-xs font-semibold uppercase tracking-[0.22em] text-amber-600"
                            >
                                Let’s get started
                            </motion.p>
                            <motion.h2
                                variants={fadeUp}
                                className="mt-4 max-w-[760px] font-heading text-[38px] font-bold leading-[1.08] tracking-[-0.01em] sm:text-5xl lg:text-[56px]"
                            >
                                Ready to find a home that is <span className="text-amber-600">made for you?</span>
                            </motion.h2>
                        </div>

                        <motion.div variants={fadeUp}>
                            <Link
                                href="/contact-us"
                                className="group relative inline-flex items-center gap-4 overflow-hidden rounded-full bg-amber-600 py-1.5 pl-7 pr-1.5 text-[14px] font-bold text-white shadow-[0_14px_34px_-14px_rgba(217,119,6,0.9)] transition-shadow duration-500 hover:shadow-[0_18px_40px_-12px_rgba(217,119,6,1)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white"
                            >
                                <span className="absolute inset-0 -translate-x-full bg-white transition-transform duration-500 ease-out group-hover:translate-x-0" />
                                <span className="relative transition-colors duration-500 group-hover:text-neutral-900">
                                    Get in touch
                                </span>
                                <span className="relative flex h-11 w-11 items-center justify-center rounded-full bg-white text-amber-600 transition-all duration-500 group-hover:rotate-45 group-hover:bg-amber-600 group-hover:text-white">
                                    <ArrowUpRight className="h-4 w-4" />
                                </span>
                            </Link>
                        </motion.div>
                    </motion.div>

                    {/* ---------- Link columns ---------- */}
                    <motion.div
                        variants={group}
                        initial="hidden"
                        whileInView="show"
                        viewport={{ once: true, amount: 0.2 }}
                        className="grid gap-12 py-16 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_1fr_1.4fr] lg:gap-14"
                    >
                        <motion.div variants={fadeUp}>
                            <Logo />
                            <p className="mt-6 max-w-[340px] text-[14.5px] leading-relaxed text-white/65">
                                RealtyCults helps you find suitable property opportunities, from residential plots to agricultural land and real estate investments. We focus on clear communication, personalized guidance, and informed property decisions.
                            </p>

                            <ul className="mt-8 flex items-center gap-3" aria-label="Social media">
                                {socials.map((s) => (
                                    <li key={s.name}>
                                        <a
                                            href={s.href}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            aria-label={s.name}
                                            className="flex h-11 w-11 items-center justify-center rounded-full border border-white/15 text-white transition-all duration-500 hover:-translate-y-1 hover:border-transparent hover:bg-amber-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                                        >
                                            <svg
                                                viewBox="0 0 24 24"
                                                width="18"
                                                height="18"
                                                fill="none"
                                                stroke="currentColor"
                                                strokeWidth="1.7"
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                aria-hidden="true"
                                            >
                                                {s.icon}
                                            </svg>
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        </motion.div>

                        <motion.nav variants={fadeUp} aria-label="Quick links">
                            <ColumnTitle>Quick links</ColumnTitle>
                            <ul className="mt-6 flex flex-col gap-1.5">
                                {quickLinks.map((l) => (
                                    <li key={l.href}>
                                        <FooterLink item={l} />
                                    </li>
                                ))}
                            </ul>
                        </motion.nav>

                        <motion.nav variants={fadeUp} aria-label="Projects">
                            <ColumnTitle>Projects</ColumnTitle>
                            <ul className="mt-6 flex flex-col gap-1.5">
                               {projectLinks.map((l) => (
    <li key={`${l.name}-${l.href}`}>
        <FooterLink item={l} />
    </li>
))}
                            </ul>
                        </motion.nav>

                        <motion.div variants={fadeUp}>
                            <ColumnTitle>Contact</ColumnTitle>
                            <div className="mt-6 flex flex-col gap-4">
                                <ContactLine icon={Phone} items={PHONE} />
                                <ContactLine icon={Mail} items={EMAIL} />
                                <ContactLine icon={MapPin} items={[ADDRESS]} external />
                            </div>
                        </motion.div>
                    </motion.div>

                    {/* ---------- Bottom bar ---------- */}
                    <div className="flex flex-col gap-5 border-t border-white/10 py-7 sm:flex-row sm:items-center sm:justify-between">
                        <p className="text-[13px] text-white/50">
                            © {year} {BRAND}. All rights reserved. Designed and Managed by{" "}<a href="https://skywarddigitalsolutions.com" target="_blank" rel="noopener noreferrer" className="text-amber-600 hover:text-amber-600">
                                Skyward Digital Solutions
                            </a>
                        </p>

                        <div className="flex items-center justify-between gap-6 sm:justify-end">
                            <ul className="flex items-center gap-6">
                                {legalLinks.map((l) => (
                                    <li key={l.href}>
                                        <Link
                                            href={l.href}
                                            className="text-[13px] text-white/50 transition-colors duration-300 hover:text-amber-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-amber-600"
                                        >
                                            {l.name}
                                        </Link>
                                    </li>
                                ))}
                            </ul>

                            <button
                                type="button"
                                onClick={toTop}
                                aria-label="Back to top"
                                className="group flex h-11 w-11 items-center justify-center rounded-full border border-white/15 text-white transition-all duration-500 hover:border-transparent hover:bg-amber-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
                            >
                                <ArrowUp className="h-4 w-4 transition-transform duration-500 group-hover:-translate-y-0.5" />
                            </button>
                        </div>
                    </div>
                </div>

                {/* Oversized wordmark: decorative, fades out toward the bottom */}
                <div
                    aria-hidden="true"
                    className="pointer-events-none mb-[-0.1em] select-none whitespace-nowrap text-center font-heading text-[30vw] font-bold leading-[0.8] tracking-tighter text-transparent bg-linear-to-b from-white/10 to-transparent bg-clip-text lg:text-[21vw]"
                >
                    {BRAND}
                </div>
            </footer>
        </MotionConfig>
    );
};

export default Footer;