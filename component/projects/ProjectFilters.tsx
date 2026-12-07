// Path: component/projects/ProjectFilters.tsx

"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import type { FilterGroups, FilterType, SelectedFilters } from "@/types/project";
import { FILTER_TYPES, FILTER_TITLES } from "@/lib/constants";

type Props = {
  groups: FilterGroups;     // Options fetched from DB
  selected: SelectedFilters; // Selected items from URL
};

const BASE_PATH = "/properties";

export default function ProjectFilters({ groups, selected }: Props) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [sel, setSel] = useState<SelectedFilters>(selected);
  const [open, setOpen] = useState<boolean>(false); // Panel on mobile

  // Sync local state when new data arrives from server
  useEffect(() => {
    setSel(selected);
  }, [selected]);

  const totalSelected = FILTER_TYPES.reduce((n, t) => n + sel[t].length, 0);

  function navigate(next: SelectedFilters): void {
    const qs = new URLSearchParams();
    FILTER_TYPES.forEach((t) => next[t].forEach((id) => qs.append(t, String(id))));
    const q = qs.toString();
    startTransition(() => {
      router.push(q ? `${BASE_PATH}?${q}` : BASE_PATH, { scroll: false });
    });
  }

  function toggle(type: FilterType, id: number): void {
    const has = sel[type].includes(id);
    const next: SelectedFilters = {
      ...sel,
      [type]: has ? sel[type].filter((x) => x !== id) : [...sel[type], id],
    };
    setSel(next);
    navigate(next);
  }

  function clearAll(): void {
    const empty: SelectedFilters = { location: [], category: [], size: [], status: [], price: [] };
    setSel(empty);
    navigate(empty);
  }

  return (
    <aside>
      {/* Mobile toggle */}
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="mb-4 flex w-full items-center justify-between rounded-lg border border-amber-200 bg-white px-4 py-3 text-sm font-semibold text-gray-800 lg:hidden"
      >
        <span>Filters {totalSelected > 0 && `(${totalSelected})`}</span>
        <span>{open ? "−" : "+"}</span>
      </button>

      <div
        className={`${open ? "block" : "hidden"} rounded-2xl border border-amber-100 bg-gradient-to-br from-white to-orange-50 p-5 lg:block ${
          isPending ? "opacity-70" : ""
        }`}
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-serif text-xl text-gray-900">Filters</h2>
          {totalSelected > 0 && (
            <button type="button" onClick={clearAll} className="text-sm font-medium text-amber-700 hover:underline">
              Clear all
            </button>
          )}
        </div>

        <div className="space-y-6">
          {FILTER_TYPES.filter((t) => groups[t].length > 0).map((t) => (
            <fieldset key={t}>
              <legend className="mb-2 text-xs font-semibold uppercase tracking-[0.2em] text-amber-600">
                {FILTER_TITLES[t]}
              </legend>
              <div className="max-h-56 space-y-2 overflow-y-auto pr-1">
                {groups[t].map((o) => (
                  <label key={o.id} className="flex cursor-pointer items-center gap-2.5 text-sm text-gray-700">
                    <input
                      type="checkbox"
                      className="h-4 w-4 accent-amber-600"
                      checked={sel[t].includes(o.id)}
                      onChange={() => toggle(t, o.id)}
                    />
                    {o.label}
                  </label>
                ))}
              </div>
            </fieldset>
          ))}

          {FILTER_TYPES.every((t) => groups[t].length === 0) && (
            <p className="text-sm text-gray-500">No filter options available yet.</p>
          )}
        </div>
      </div>
    </aside>
  );
}