// Path: component/projects/ProjectCard.tsx

import Link from "next/link";
import CardSlider from "@/component/projects/CardSlider";
import type { ProjectDTO } from "@/types/project";
import { formatPrice, statusBadgeClass, whatsappLink } from "@/lib/format";
import { toProjectSlug } from "@/lib/slug";

const dtCls = "text-[11px] font-semibold uppercase tracking-[0.2em] text-amber-600";
export default function ProjectCard({ project: p }: { project: ProjectDTO }) {

  const slug = toProjectSlug(p.title);

  return (
    <article className="flex flex-col overflow-hidden rounded-2xl border border-amber-100 bg-linear-to-br from-white to-orange-50 shadow-sm transition hover:shadow-lg">
      {/* Photographs + status */}
      <div className="relative">
        <CardSlider images={p.images} title={p.title} />
        {p.status && (
          <span
            className={`absolute left-3 top-3 rounded-full px-3 py-1 text-xs font-semibold shadow ${statusBadgeClass(
              p.status.label
            )}`}
          >
            {p.status.label}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        {/* Name */}
        <h2 className="font-serif text-xl text-gray-900">
      <Link href={`/properties/${slug}`} className="hover:text-amber-700">
  {p.title}
</Link>
        </h2>

        {/* Location */}
        {p.location && (
          <p className="mt-1 flex items-center gap-1.5 text-sm text-gray-600">
            <svg className="h-4 w-4 shrink-0 text-amber-600" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
              <path
                fillRule="evenodd"
                d="M10 18s6-5.2 6-10a6 6 0 10-12 0c0 4.8 6 10 6 10zm0-7.5a2.5 2.5 0 100-5 2.5 2.5 0 000 5z"
                clipRule="evenodd"
              />
            </svg>
            {p.location.label}
          </p>
        )}

        {/* Category, Price, Developer */}
        <dl className="mt-4 grid grid-cols-2 gap-x-4 gap-y-3">
          {p.category && (
            <div>
              <dt className={dtCls}>Category</dt>
              <dd className="mt-0.5 text-sm text-gray-800">{p.category.label}</dd>
            </div>
          )}
          {p.starting_price !== null && (
            <div>
              <dt className={dtCls}>Starting Price</dt>
              <dd className="mt-0.5 text-sm font-semibold text-gray-900">{formatPrice(p.starting_price)}</dd>
            </div>
          )}
          {p.developer_name && (
            <div className="col-span-2">
              <dt className={dtCls}>Developer</dt>
              <dd className="mt-0.5 text-sm text-gray-800">{p.developer_name}</dd>
            </div>
          )}
        </dl>

        {/* Available sizes */}
        {p.sizes.length > 0 && (
          <div className="mt-4">
            <p className={dtCls}>Available Sizes</p>
            <div className="mt-1.5 flex flex-wrap gap-2">
              {p.sizes.map((s) => (
                <span key={s.id} className="rounded-full border border-amber-200 bg-white px-3 py-1 text-xs text-gray-700">
                  {s.label}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Actions */}
        <div className="mt-auto space-y-2 pt-5">
          <a
            href={whatsappLink(p.title, p.location?.label)}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center justify-center rounded-lg bg-green-600 py-2.5 text-sm font-semibold text-white transition hover:bg-green-700"
          >
            Enquire on WhatsApp
          </a>
          <div className="grid grid-cols-2 gap-2">
            <Link
              href={`/properties/${slug}`}
              className="rounded-lg border border-amber-300 py-2 text-center text-sm font-medium text-amber-800 transition hover:bg-amber-50"
            >
              View Details
            </Link>
            {p.brochure ? (
              <a
                href={p.brochure}
                download
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-lg border border-gray-300 py-2 text-center text-sm font-medium text-gray-700 transition hover:bg-gray-50"
              >
                Download Brochure
              </a>
            ) : (
              <span className="rounded-lg bg-gray-100 py-2 text-center text-sm text-gray-400">Brochure N/A</span>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
