"use client";
import React, { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { ChevronDown, ChevronRight, Grid, Phone, Search, X } from "lucide-react";
import Image from "next/image";
import { logo } from "@/assets";
import { toProjectSlug } from "@/lib/slug";

const EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export interface HeaderProjectItem {
  id: number | string;
  title: string;
  slug?: string;
  href?: string;
}

export interface HeaderProjectType {
  id: number | string;
  name: string;
  href: string;
  projects: HeaderProjectItem[];
}

interface ApiProjectRow {
  id: number | string;
  slug?: string;
  title: string;
  category?: { id?: number | string; label: string } | null;
}

interface StaticNavItem {
  name: string;
  href: string;
  isProjects?: boolean;
}

const navItems: StaticNavItem[] = [
  { name: "Home", href: "/" },
  { name: "About Us", href: "/about-us" },
  { name: "Projects", href: "/properties", isProjects: true },
  { name: "Privacy Policy", href: "/privacy-policy" },
  { name: "Blogs", href: "/blogs" },
  { name: "Contact Us", href: "/contact-us" },
];

const PHONE_DISPLAY = "(+91) 9205999692";
const PHONE_HREF = "tel:+919205999692";

function getProjectHref(item: { id: number | string; title: string; slug?: string; href?: string }): string {
  if (item.href) return item.href;
  const projectSlug =  toProjectSlug(item.title) ??  item.slug;
  return `/properties/${projectSlug}`;
}

/* Helper: flatten /api/projects rows into 2-level types -> properties */
function groupProjectsByType(rows: ApiProjectRow[]): HeaderProjectType[] {
  const map = new Map<string, HeaderProjectType>();

  for (const row of rows) {
    const typeName = row.category?.label?.trim() || "General";
    const typeKey = String(row.category?.id ?? typeName).toLowerCase();
    const categoryQueryId =
      row.category?.id !== undefined ? String(row.category.id) : encodeURIComponent(typeName);
    const projectSlug = row.slug ?? toProjectSlug(row.title);

    if (!map.has(typeKey)) {
      map.set(typeKey, {
        id: row.category?.id ?? typeKey,
        name: typeName,
        href: `/properties?category=${categoryQueryId}`,
        projects: [],
      });
    }

    map.get(typeKey)!.projects.push({
      id: row.id,
      slug: projectSlug,
      title: row.title,
      href: `/properties/${projectSlug}`,
    });
  }

  return Array.from(map.values());
}

/* ------------------------------------------------------------------ */
/*  Small pieces                                                       */
/* ------------------------------------------------------------------ */
const Logo: React.FC<{ onClick?: () => void }> = ({ onClick }) => (
  <Link href="/" onClick={onClick} aria-label="RealtyCults home">
    <Image src={logo} alt="RealtyCults" className="w-[28vw] max-w-32 object-contain" />
  </Link>
);

interface IconButtonProps {
  label: string;
  onClick: () => void;
  expanded?: boolean;
  children: React.ReactNode;
}

const IconButton: React.FC<IconButtonProps> = ({ label, onClick, expanded, children }) => (
  <button
    type="button"
    aria-label={label}
    aria-expanded={expanded}
    onClick={onClick}
    className="group flex h-11 w-11 items-center justify-center rounded-full border border-white/10 bg-white/10 text-white backdrop-blur-md transition-all duration-500 hover:scale-105 hover:border-transparent hover:bg-amber-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
  >
    <span className="transition-transform duration-500 group-hover:rotate-90">{children}</span>
  </button>
);

const QuoteButton: React.FC = () => (
  <Link
    href="/contact-us"
    className="group relative hidden h-11 items-center overflow-hidden rounded-full bg-amber-600 px-6 text-[13px] font-bold shadow-[0_10px_30px_-10px_rgba(217,119,6,0.8)] transition-shadow duration-500 hover:shadow-[0_14px_40px_-8px_rgba(217,119,6,1)] md:inline-flex"
  >
    <span className="absolute inset-0 -translate-x-full bg-white transition-transform duration-500 ease-out group-hover:translate-x-0" />
    <span className="relative block h-[1.2em] overflow-hidden leading-[1.2em]">
      <span className="block text-white transition-transform duration-500 group-hover:-translate-y-full">
        Get A Quote!
      </span>
      <span className="absolute left-0 top-full block text-amber-600 transition-transform duration-500 group-hover:-translate-y-full">
        Get A Quote!
      </span>
    </span>
  </Link>
);

interface HeaderProps {
  projectTypes?: HeaderProjectType[];
}

/* ------------------------------------------------------------------ */
/*  Header                                                             */
/* ------------------------------------------------------------------ */
const Header: React.FC<HeaderProps> = ({ projectTypes: initialTypes }) => {
  const pathname = usePathname();
  const router = useRouter();

  const [scrolled, setScrolled] = useState(false);
  const [projectsMenuOpen, setProjectsMenuOpen] = useState(false);
  const [activeTypeId, setActiveTypeId] = useState<string | number | null>(null);

  const [searchOpen, setSearchOpen] = useState(false);
  const [panelOpen, setPanelOpen] = useState(false);
  const [mobileProjectsOpen, setMobileProjectsOpen] = useState(false);
  const [mobileOpenTypeId, setMobileOpenTypeId] = useState<string | number | null>(null);
  const [query, setQuery] = useState("");

  const [projectTypes, setProjectTypes] = useState<HeaderProjectType[]>(initialTypes ?? []);
  const [loadingProjects, setLoadingProjects] = useState(!initialTypes?.length);

  const isActive = (href: string): boolean =>
    href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(`${href}/`);

  const closeAllMenus = () => {
    setPanelOpen(false);
    setSearchOpen(false);
    setProjectsMenuOpen(false);
  };

  /* Fetch project types + properties from API if not passed from server layout */
  useEffect(() => {
    if (initialTypes?.length) {
      setProjectTypes(initialTypes);
      setLoadingProjects(false);
      return;
    }

    let active = true;
    setLoadingProjects(true);

    fetch("/api/projects", { cache: "no-store" })
      .then(async (res) => {
        const json = (await res.json()) as { data?: ApiProjectRow[] };
        if (!res.ok || !json.data) throw new Error("Failed to load projects menu");
        return json.data;
      })
      .then((rows) => {
        if (!active) return;
        const grouped = groupProjectsByType(rows);
        setProjectTypes(grouped);
        if (grouped.length > 0) setActiveTypeId(grouped[0].id);
        setLoadingProjects(false);
      })
      .catch(() => {
        if (active) setLoadingProjects(false);
      });

    return () => {
      active = false;
    };
  }, [initialTypes]);

  /* Default first type when opening Projects menu */
  useEffect(() => {
    if (projectsMenuOpen && projectTypes.length > 0 && activeTypeId === null) {
      setActiveTypeId(projectTypes[0].id);
    }
  }, [projectsMenuOpen, projectTypes, activeTypeId]);

  /* Transparent at the top, dark glass after scrolling */
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  /* Close menus when route changes */
  useEffect(() => {
    setPanelOpen(false);
    setSearchOpen(false);
    setProjectsMenuOpen(false);
  }, [pathname]);

  /* Lock body scroll while side panel is open */
  useEffect(() => {
    document.body.style.overflow = panelOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [panelOpen]);

  /* Escape closes dropdown, search and panel */
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        closeAllMenus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  const submitSearch = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const q = query.trim();
    if (!q) return;
    router.push(`/search?q=${encodeURIComponent(q)}`);
    setSearchOpen(false);
  };

  const selectedType = projectTypes.find((t) => t.id === activeTypeId) ?? projectTypes[0] ?? null;
  const solid = scrolled || searchOpen;

  return (
    <MotionConfig reducedMotion="user">
      <motion.header
        initial={{ opacity: 0, y: -28 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.9, ease: EASE }}
        className={`fixed inset-x-0 top-0 z-50 border-b text-white transition-all duration-500 ${
          solid
            ? "border-white/10 bg-neutral-950/80 shadow-[0_10px_40px_-20px_rgba(0,0,0,0.8)] backdrop-blur-xl"
            : "border-transparent bg-transparent"
        }`}
      >
        <div
          className={`mx-auto flex max-w-[1500px] items-center justify-between px-6 transition-all duration-500 lg:px-14 ${
            scrolled ? "h-20" : "h-24"
          }`}
        >
          {/* Left: logo + nav */}
          <div className="flex items-center gap-12 xl:gap-16">
            <Logo onClick={closeAllMenus} />

            <nav className="hidden items-center gap-7 lg:flex" aria-label="Primary">
              {navItems.map((item) => {
                const active = isActive(item.href);

                if (!item.isProjects) {
                  return (
                    <Link
                      key={item.name}
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={`group relative py-8 text-[13px] font-semibold transition-colors duration-300 hover:text-amber-600 focus-visible:text-amber-600 focus-visible:outline-none ${
                        active ? "text-amber-600" : "text-white/90"
                      }`}
                    >
                      {item.name}
                      <span
                        className={`absolute bottom-6 left-0 h-[2px] w-full origin-left bg-amber-600 transition-transform duration-500 ${
                          active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
                        }`}
                      />
                    </Link>
                  );
                }

                /* 2-Step Projects Mega/Cascading Dropdown */
                return (
                  <div
                    key={item.name}
                    className="relative"
                    onMouseEnter={() => {
                      setProjectsMenuOpen(true);
                      if (projectTypes.length > 0 && activeTypeId === null) {
                        setActiveTypeId(projectTypes[0].id);
                      }
                    }}
                    onMouseLeave={() => setProjectsMenuOpen(false)}
                    onBlur={(e) => {
                      if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                        setProjectsMenuOpen(false);
                      }
                    }}
                  >
                    <div className="flex items-center gap-1">
                      <Link
                        href={item.href}
                        onClick={() => setProjectsMenuOpen(false)}
                        aria-current={active ? "page" : undefined}
                        className={`group relative py-8 text-[13px] font-semibold transition-colors duration-300 hover:text-amber-600 focus-visible:text-amber-600 focus-visible:outline-none ${
                          active ? "text-amber-600" : "text-white/90"
                        }`}
                      >
                        {item.name}
                        <span
                          className={`absolute bottom-6 left-0 h-[2px] w-full origin-left bg-amber-600 transition-transform duration-500 ${
                            active ? "scale-x-100" : "scale-x-0 group-hover:scale-x-100"
                          }`}
                        />
                      </Link>

                      <button
                        type="button"
                        aria-label={`${projectsMenuOpen ? "Close" : "Open"} ${item.name} menu`}
                        aria-expanded={projectsMenuOpen}
                        onClick={() => setProjectsMenuOpen((prev) => !prev)}
                        className="-ml-0.5 rounded p-1 text-white/80 transition-colors hover:text-amber-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-white"
                      >
                        <ChevronDown
                          className={`h-3 w-3 transition-transform duration-300 ${
                            projectsMenuOpen ? "rotate-180" : ""
                          }`}
                        />
                      </button>
                    </div>

                    <AnimatePresence>
                      {projectsMenuOpen && (
                        <motion.div
                          initial={{ opacity: 0, y: 14 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 8 }}
                          transition={{ duration: 0.25, ease: EASE }}
                          className="absolute left-0 top-full z-50 pt-1"
                        >
                          <div className="flex min-w-[480px] overflow-hidden rounded-2xl border border-white/10 bg-neutral-950/95 shadow-2xl backdrop-blur-xl">
                            {/* Step 1: Project Types -> /properties?... */}
                            <div className="w-56 border-r border-white/10 p-2">
                              <p className="px-3 py-2 text-[10px] font-bold uppercase tracking-[0.18em] text-amber-500">
                                Project Types
                              </p>

                              {loadingProjects && (
                                <p className="px-3 py-3 text-xs text-white/50">Loading types...</p>
                              )}

                              {!loadingProjects && projectTypes.length === 0 && (
                                <Link
                                  href="/properties"
                                  onClick={() => setProjectsMenuOpen(false)}
                                  className="block rounded-xl px-3 py-2.5 text-sm text-white/75 hover:bg-white/5 hover:text-white"
                                >
                                  All Projects
                                </Link>
                              )}

                              {projectTypes.map((type) => {
                                const isTypeActive = selectedType?.id === type.id;
                                return (
                                  <Link
                                    key={type.id}
                                    href={type.href}
                                    onClick={() => setProjectsMenuOpen(false)}
                                    onMouseEnter={() => setActiveTypeId(type.id)}
                                    onFocus={() => setActiveTypeId(type.id)}
                                    className={`group flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm transition-all duration-200 ${
                                      isTypeActive
                                        ? "bg-amber-600/15 font-medium text-amber-400"
                                        : "text-white/75 hover:bg-white/5 hover:text-white"
                                    }`}
                                  >
                                    <span className="truncate">{type.name}</span>
                                    <ChevronRight
                                      className={`h-4 w-4 shrink-0 transition-transform duration-200 ${
                                        isTypeActive ? "translate-x-0.5 text-amber-400" : "text-white/40"
                                      }`}
                                    />
                                  </Link>
                                );
                              })}
                            </div>

                            {/* Step 2: Properties under hovered Type -> /properties/[slug] */}
                            <div className="w-64 p-2">
                              <p className="px-3 py-2 text-[10px] font-bold uppercase tracking-[0.18em] text-white/50">
                                {selectedType ? `${selectedType.name} Properties` : "Properties"}
                              </p>

                              {loadingProjects && (
                                <p className="px-3 py-3 text-xs text-white/50">Loading properties...</p>
                              )}

                              {!loadingProjects && selectedType && selectedType.projects.length === 0 && (
                                <p className="px-3 py-3 text-xs text-white/50">
                                  No properties in this type yet.
                                </p>
                              )}

                              {!loadingProjects &&
                                selectedType?.projects.map((proj) => (
                                  <Link
                                    key={proj.id}
                                    href={getProjectHref(proj)}
                                    onClick={() => setProjectsMenuOpen(false)}
                                    className="group flex items-center gap-2.5 rounded-xl px-3.5 py-2.5 text-sm text-white/80 transition-all duration-200 hover:bg-white/5 hover:pl-4 hover:text-white"
                                  >
                                    <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-amber-600/70 transition-colors group-hover:bg-amber-500" />
                                    <span className="truncate">{proj.title}</span>
                                  </Link>
                                ))}
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                );
              })}
            </nav>
          </div>

          {/* Right: phone, CTA, icons */}
          <div className="flex items-center gap-4 xl:gap-5">
            <a
              href={PHONE_HREF}
              className="group hidden items-center gap-3 xl:flex"
              aria-label={`Call us at ${PHONE_DISPLAY}`}
            >
              <Phone className="h-6 w-6 text-white/80 transition-all duration-500 group-hover:-rotate-12 group-hover:text-amber-600" />
              <span className="leading-tight">
                <span className="block text-[11px] text-white/70">Call Us Phone</span>
                <span className="block text-[15px] font-semibold">{PHONE_DISPLAY}</span>
              </span>
            </a>

            <QuoteButton />

            <div className="flex items-center gap-3">
              <IconButton
                label={searchOpen ? "Close search" : "Open search"}
                expanded={searchOpen}
                onClick={() => setSearchOpen((v) => !v)}
              >
                {searchOpen ? <X className="h-4 w-4" /> : <Search className="h-4 w-4" />}
              </IconButton>
              <IconButton label="Open menu" expanded={panelOpen} onClick={() => setPanelOpen(true)}>
                <Grid className="h-4 w-4" />
              </IconButton>
            </div>
          </div>
        </div>

        {/* Search drawer */}
        <AnimatePresence>
          {searchOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.4, ease: EASE }}
              className="overflow-hidden border-t border-white/10"
            >
              <form
                onSubmit={submitSearch}
                className="mx-auto flex max-w-3xl items-center gap-4 px-6 py-6"
                role="search"
              >
                <Search className="h-5 w-5 shrink-0 text-white/50" />
                <input
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search projects, blogs and more"
                  aria-label="Search the site"
                  autoFocus
                  className="w-full bg-transparent text-lg text-white placeholder-white/40 outline-none"
                />
                <button
                  type="submit"
                  className="rounded-full bg-amber-600 px-5 py-2 text-[13px] font-bold text-white transition-transform duration-300 hover:scale-105"
                >
                  Search
                </button>
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.header>

      {/* ---------- Side panel (mobile + drawer) ---------- */}
      <AnimatePresence>
        {panelOpen && (
          <>
            <motion.div
              key="backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35 }}
              onClick={() => setPanelOpen(false)}
              className="fixed inset-0 z-[60] bg-black/70 backdrop-blur-sm"
              aria-hidden="true"
            />

            <motion.aside
              key="panel"
              role="dialog"
              aria-modal="true"
              aria-label="Site menu"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.6, ease: EASE }}
              className="fixed right-0 top-0 z-[70] flex h-full w-[88%] max-w-sm flex-col overflow-y-auto bg-neutral-950 px-8 py-8 text-white shadow-2xl"
            >
              <div className="flex items-center justify-between">
                <Logo onClick={closeAllMenus} />
                <button
                  type="button"
                  aria-label="Close menu"
                  onClick={() => setPanelOpen(false)}
                  className="group flex h-11 w-11 items-center justify-center rounded-full border border-white/15 transition-all duration-500 hover:rotate-90 hover:border-transparent hover:bg-amber-600 hover:text-neutral-950"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <motion.ul
                initial="hidden"
                animate="show"
                variants={{
                  hidden: {},
                  show: { transition: { staggerChildren: 0.06, delayChildren: 0.25 } },
                }}
                className="mt-12 flex flex-col"
              >
                {navItems.map((item) => {
                  const active = isActive(item.href);

                  return (
                    <motion.li
                      key={item.name}
                      variants={{
                        hidden: { opacity: 0, x: 30 },
                        show: { opacity: 1, x: 0, transition: { duration: 0.6, ease: EASE } },
                      }}
                      className="border-b border-white/10"
                    >
                      <div className="flex items-center justify-between">
                        <Link
                          href={item.href}
                          onClick={() => setPanelOpen(false)}
                          className={`group flex-1 py-4 text-xl font-semibold transition-all duration-300 hover:translate-x-1 hover:text-amber-600 ${
                            active ? "text-amber-600" : "text-white"
                          }`}
                        >
                          {item.name}
                        </Link>
                        {item.isProjects && (
                          <button
                            type="button"
                            aria-label={`${mobileProjectsOpen ? "Collapse" : "Expand"} ${item.name}`}
                            aria-expanded={mobileProjectsOpen}
                            onClick={() => setMobileProjectsOpen((v) => !v)}
                            className="rounded-full p-2 text-white/70 transition-colors hover:text-amber-600"
                          >
                            <ChevronDown
                              className={`h-5 w-5 transition-transform duration-300 ${
                                mobileProjectsOpen ? "rotate-180" : ""
                              }`}
                            />
                          </button>
                        )}
                      </div>

                      {item.isProjects && (
                        <AnimatePresence initial={false}>
                          {mobileProjectsOpen && (
                            <motion.div
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: "auto", opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={{ duration: 0.4, ease: EASE }}
                              className="overflow-hidden pb-3 pl-3"
                            >
                              {projectTypes.map((type) => {
                                const typeExpanded = mobileOpenTypeId === type.id;
                                return (
                                  <div key={type.id} className="border-l border-white/10 py-1 pl-3">
                                    <div className="flex items-center justify-between">
                                      <Link
                                        href={type.href}
                                        onClick={() => setPanelOpen(false)}
                                        className="flex-1 py-2 text-base font-medium text-white/85 transition-colors hover:text-amber-400"
                                      >
                                        {type.name}
                                      </Link>
                                      {type.projects.length > 0 && (
                                        <button
                                          type="button"
                                          aria-label={`Toggle ${type.name} properties`}
                                          aria-expanded={typeExpanded}
                                          onClick={() =>
                                            setMobileOpenTypeId(typeExpanded ? null : type.id)
                                          }
                                          className="p-1.5 text-white/60 hover:text-amber-400"
                                        >
                                          <ChevronDown
                                            className={`h-4 w-4 transition-transform ${
                                              typeExpanded ? "rotate-180" : ""
                                            }`}
                                          />
                                        </button>
                                      )}
                                    </div>

                                    {typeExpanded && type.projects.length > 0 && (
                                      <ul className="mt-1 space-y-1 pl-3">
                                        {type.projects.map((proj) => (
                                          <li key={proj.id}>
                                            <Link
                                              href={getProjectHref(proj)}
                                              onClick={() => setPanelOpen(false)}
                                              className="block py-1.5 text-sm text-white/65 transition-colors hover:text-amber-400"
                                            >
                                              {proj.title}
                                            </Link>
                                          </li>
                                        ))}
                                      </ul>
                                    )}
                                  </div>
                                );
                              })}
                            </motion.div>
                          )}
                        </AnimatePresence>
                      )}
                    </motion.li>
                  );
                })}
              </motion.ul>

              <div className="mt-auto pt-10">
                <a href={PHONE_HREF} className="group flex items-center gap-4">
                  <span className="flex h-12 w-12 items-center justify-center rounded-full border border-white/15 transition-all duration-500 group-hover:border-transparent group-hover:bg-amber-600 group-hover:text-neutral-950">
                    <Phone className="h-5 w-5" />
                  </span>
                  <span className="leading-tight">
                    <span className="block text-xs text-white/60">Call Us Phone</span>
                    <span className="block text-base font-semibold">{PHONE_DISPLAY}</span>
                  </span>
                </a>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </MotionConfig>
  );
};

export default Header;