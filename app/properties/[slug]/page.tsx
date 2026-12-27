// Path: app/properties/[slug]/page.tsx

import { notFound, permanentRedirect } from "next/navigation";
import type { Metadata } from "next";
import Globalbanner from "@/component/global/banner";

import { getProject, getProjects } from "@/lib/projects";
import { formatPrice, statusBadgeClass, whatsappLink } from "@/lib/format";
import { toProjectSlug } from "@/lib/slug";
import ProjectGallery from "@/component/projects/ProjectGallery";

export const dynamic = "force-dynamic";

type Props = { params: Promise<{ slug: string }> };

const EMPTY_FILTERS = {
  location: [],
  category: [],
  size: [],
  status: [],
  price: [],
};

async function resolveProject(slugParam: string) {
  const decoded = decodeURIComponent(slugParam);

  // 1. Agar purana numeric ID URL (/properties/1) hit ho, to ID se fetch karke slug par redirect karein
  if (/^\d+$/.test(decoded)) {
    const byId = await getProject(decoded);
    if (!byId) return { project: null, redirectSlug: null };
    const canonicalSlug = (byId as { slug?: string }).slug ?? toProjectSlug(byId.title);
    return { project: byId, redirectSlug: canonicalSlug };
  }

  // 2. Slug se project match karein
  const all = await getProjects(EMPTY_FILTERS);
  const matched = all.find(
    (p) => ((p as { slug?: string }).slug ?? toProjectSlug(p.title)) === decoded
  );

  if (!matched) return { project: null, redirectSlug: null };

  // Full details (description, details, highlights) ke liye getProject(id) call karein
  const fullProject = await getProject(String(matched.id));
  return { project: fullProject ?? matched, redirectSlug: null };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const { project } = await resolveProject(slug);
  if (!project) return { title: "Project not found" };

  return {
    title: project.title,
    description: (project.description ?? "").slice(0, 160),
    openGraph: { images: project.images[0] ? [project.images[0]] : [] },
  };
}

const dtCls = "text-xs font-semibold uppercase tracking-[0.25em] text-amber-600";

export default async function ProjectDetailPage({ params }: Props) {
  const { slug } = await params;
  const { project, redirectSlug } = await resolveProject(slug);

  if (!project) notFound();
  if (redirectSlug) permanentRedirect(`/properties/${redirectSlug}`);

  const paragraphs: string[] = (project.description ?? "")
    .split(/\n+/)
    .map((s) => s.trim())
    .filter(Boolean);

  return (
    <>
      <Globalbanner title={project.title} slug={`projects / ${project.title}`} />
    <main className="bg-white">

      <section className="mx-auto max-w-6xl px-4 py-10 sm:py-16">
        <div className="grid gap-10 lg:grid-cols-2">
          <ProjectGallery images={project.images} title={project.title} />

          {/* Key info + actions */}
          <div>
            {project.status && (
              <span
                className={`inline-block rounded-full px-3 py-1 text-xs font-semibold ${statusBadgeClass(
                  project.status.label
                )}`}
              >
                {project.status.label}
              </span>
            )}

            {project.starting_price !== null && (
              <p className="mt-4">
                <span className={dtCls}>Starting Price</span>
                <span className="mt-1 block font-serif text-4xl text-gray-900">
                  {formatPrice(project.starting_price)}
                </span>
              </p>
            )}

            <dl className="mt-6 grid grid-cols-2 gap-5">
              {project.location && (
                <div>
                  <dt className={dtCls}>Location</dt>
                  <dd className="mt-1 text-gray-800">{project.location.label}</dd>
                </div>
              )}
              {project.category && (
                <div>
                  <dt className={dtCls}>Category</dt>
                  <dd className="mt-1 text-gray-800">{project.category.label}</dd>
                </div>
              )}
              {project.developer_name && (
                <div className="col-span-2">
                  <dt className={dtCls}>Developer</dt>
                  <dd className="mt-1 text-gray-800">{project.developer_name}</dd>
                </div>
              )}
            </dl>

            {project.sizes.length > 0 && (
              <div className="mt-6">
                <p className={dtCls}>Available Sizes</p>
                <div className="mt-2 flex flex-wrap gap-2">
                  {project.sizes.map((s) => (
                    <span
                      key={s.id}
                      className="rounded-full border border-amber-200 bg-orange-50 px-4 py-1.5 text-sm text-gray-700"
                    >
                      {s.label}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="mt-8 flex flex-wrap gap-3">
              <a
                href={whatsappLink(project.title, project.location?.label)}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-lg bg-green-600 px-6 py-3 font-semibold text-white transition hover:bg-green-700"
              >
                Enquire on WhatsApp
              </a>
              {project.brochure && (
                <a
                  href={project.brochure}
                  download
                  target="_blank"
                  rel="noopener noreferrer"
                  className="rounded-lg border border-gray-300 px-6 py-3 font-medium text-gray-700 transition hover:bg-gray-50"
                >
                  Download Brochure
                </a>
              )}
            </div>
          </div>
        </div>

        {/* Label / Value cards (admin ne jo labels/values diye) */}
        {project.details.length > 0 && (
          <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {project.details.map((d) => (
              <div
                key={d.label}
                className="rounded-2xl border border-amber-100 bg-gradient-to-br from-white to-orange-50 p-6"
              >
                <p className={dtCls}>{d.label}</p>
                <p className="mt-3 font-serif text-xl text-gray-900 sm:text-2xl">{d.value}</p>
              </div>
            ))}
          </div>
        )}

        {paragraphs.length > 0 && (
          <div className="mt-10">
            <h2 className="font-serif text-3xl text-gray-900">Description</h2>
            <div className="mt-4 space-y-4 leading-relaxed text-gray-600">
              {paragraphs.map((para, i) => (
                <p key={i}>{para}</p>
              ))}
            </div>
          </div>
        )}

        {project.highlights.length > 0 && (
          <div className="mt-10">
            <h2 className="font-serif text-3xl text-gray-900">Highlights</h2>
            <ul className="mt-5 grid gap-3 sm:grid-cols-2">
              {project.highlights.map((h) => (
                <li
                  key={h}
                  className="flex items-start gap-3 rounded-xl border border-amber-100 bg-orange-50/50 px-4 py-3 text-gray-700"
                >
                  <svg
                    className="mt-0.5 h-5 w-5 shrink-0 text-amber-600"
                    viewBox="0 0 20 20"
                    fill="currentColor"
                    aria-hidden="true"
                  >
                    <path
                      fillRule="evenodd"
                      d="M16.7 5.3a1 1 0 010 1.4l-7.5 7.5a1 1 0 01-1.4 0L3.3 9.7a1 1 0 011.4-1.4l3.8 3.8 6.8-6.8a1 1 0 011.4 0z"
                      clipRule="evenodd"
                    />
                  </svg>
                  <span>{h}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>
    </main>
    </>
  );
}