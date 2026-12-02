// Path: app/admin/dashboard/filters/page.tsx

"use client";

import Link from "next/link";
import Globalbanner from "@/component/global/banner";
import FilterManager from "@/component/admin/FilterManager";

export default function FiltersPage() {
  return (
    <main className="bg-gray-100 min-h-screen">
      <Globalbanner title="Manage Filters" slug="manage filters" />
      <div className="px-4 py-8 sm:py-12">
        <div className="mx-auto mb-6 max-w-4xl">
          <Link href="/admin/dashboard" className="text-sm font-medium text-indigo-600 hover:underline">
            ← Back to Dashboard
          </Link>
        </div>
        <FilterManager />
      </div>
    </main>
  );
}
