// Path: app/properties/page.tsx

import Link from "next/link";
import type { Metadata } from "next";
import Globalbanner from "@/component/global/banner";
import ProjectCard from "@/component/projects/ProjectCard";
import ProjectFilters from "@/component/projects/ProjectFilters";
import { getFilterOptions, getProjects, parseFilters } from "@/lib/projects";

export const dynamic = "force-dynamic"; // naya project / filter turant dikhe

export const metadata: Metadata = {
  title: "Our Projects",
  description: "Location, category, price, size aur status ke hisaab se hamare real estate projects dekhein.",
};

type SearchParams = Record<string, string | string[] | undefined>;
type Props = { searchParams: Promise<SearchParams> };

const toArr = (v: string | string[] | undefined): string[] =>
  v === undefined ? [] : Array.isArray(v) ? v : [v];

export default async function PropertiesPage({ searchParams }: Props) {
  const sp = await searchParams;
  const selected = parseFilters((k) => toArr(sp[k]));

  const [groups, projects] = await Promise.all([getFilterOptions(), getProjects(selected)]);

  return (
    <main className="bg-white">
      <Globalbanner title="Our Projects" slug="projects" />

      <section className="mx-auto max-w-7xl px-4 py-10 sm:py-16">
        <div className="lg:grid lg:grid-cols-[280px_1fr] lg:gap-8">
          <ProjectFilters groups={groups} selected={selected} />

          <div>
            <p className="mb-5 text-sm text-gray-500">
              {projects.length} project{projects.length === 1 ? "" : "s"} mile
            </p>

            {projects.length === 0 ? (
              <div className="rounded-2xl border border-amber-100 bg-orange-50/50 p-10 text-center">
                <p className="text-gray-600">Is filter ke hisaab se koi project nahi mila.</p>
                <Link href="/properties" className="mt-3 inline-block font-medium text-amber-700 hover:underline">
                  Saare filters hatao
                </Link>
              </div>
            ) : (
              <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {projects.map((p) => (
                  <ProjectCard key={p.id} project={p} />
                ))}
              </div>
            )}
          </div>
        </div>
      </section>
    </main>
  );
}
