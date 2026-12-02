// Path: component/admin/FilterManager.tsx

"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type { FilterGroups, FilterOptionDTO, FilterType } from "@/types/project";
import { FILTER_TYPES, FILTER_TITLES } from "@/lib/constants";
import { formatRange, lakhToRupees, rupeesToLakh } from "@/lib/format";

type FormState = { label: string; min: string; max: string; sort: string };
const EMPTY: FormState = { label: "", min: "", max: "", sort: "" };

const HINTS: Record<FilterType, string> = {
  location: "Jaise: CR Park, Greater Kailash, Saket",
  category: "Jaise: Builder Floor, Residential Plot, Apartment",
  size: "Jaise: 100 Sq Yards, 233 Sq Yards, 2 BHK",
  status: "Jaise: New Launch, Ongoing, Ready to Move",
  price: "Price range banao. Min/Max Lakh me likho (1 Cr = 100 Lakh). Min shamil hai, Max shamil nahi hai.",
};

const inputCls =
  "w-full rounded-lg border border-gray-300 px-3 py-2 text-gray-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200";

export default function FilterManager() {
  const router = useRouter();
  const [groups, setGroups] = useState<FilterGroups | null>(null);
  const [active, setActive] = useState<FilterType>("location");
  const [form, setForm] = useState<FormState>(EMPTY);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [error, setError] = useState<string>("");
  const [busy, setBusy] = useState<boolean>(false);

  const load = useCallback(async (): Promise<void> => {
    try {
      const res = await fetch("/api/filter-options", { cache: "no-store" });
      const data = (await res.json()) as { data?: FilterGroups; error?: string };
      if (!res.ok || !data.data) throw new Error(data.error || "Options load nahi hue");
      setGroups(data.data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  function switchTab(t: FilterType): void {
    setActive(t);
    setForm(EMPTY);
    setEditingId(null);
    setError("");
  }

  async function request(url: string, method: string, body?: unknown): Promise<boolean> {
    const res = await fetch(url, {
      method,
      headers: body ? { "Content-Type": "application/json" } : undefined,
      body: body ? JSON.stringify(body) : undefined,
    });
    if (res.status === 401) {
      router.replace("/admin");
      return false;
    }
    if (!res.ok) {
      const d = (await res.json().catch(() => ({}))) as { error?: string };
      setError(d.error || "Request failed");
      return false;
    }
    return true;
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>): Promise<void> {
    e.preventDefault();
    setError("");
    if (!form.label.trim()) return setError("Label likho");

    const payload: Record<string, unknown> = {
      label: form.label.trim(),
      sort_order: form.sort === "" ? 0 : Number(form.sort),
    };
    if (active === "price") {
      payload.min_value = lakhToRupees(form.min);
      payload.max_value = lakhToRupees(form.max);
    }

    setBusy(true);
    const ok =
      editingId === null
        ? await request("/api/filter-options", "POST", { type: active, ...payload })
        : await request(`/api/filter-options/${editingId}`, "PUT", payload);
    setBusy(false);

    if (ok) {
      setForm(EMPTY);
      setEditingId(null);
      await load();
    }
  }

  function startEdit(o: FilterOptionDTO): void {
    setEditingId(o.id);
    setError("");
    setForm({
      label: o.label,
      min: rupeesToLakh(o.min_value),
      max: rupeesToLakh(o.max_value),
      sort: String(o.sort_order),
    });
  }

  async function handleDelete(o: FilterOptionDTO): Promise<void> {
    if (!confirm(`"${o.label}" delete karna hai?`)) return;
    setError("");
    if (await request(`/api/filter-options/${o.id}`, "DELETE")) await load();
  }

  const list: FilterOptionDTO[] = groups ? groups[active] : [];

  return (
    <div className="mx-auto w-full max-w-4xl">
      {/* Tabs */}
      <div className="mb-6 flex flex-wrap gap-2">
        {FILTER_TYPES.map((t) => (
          <button
            key={t}
            onClick={() => switchTab(t)}
            className={`rounded-full px-4 py-2 text-sm font-medium transition ${
              t === active ? "bg-indigo-600 text-white" : "bg-white text-gray-700 hover:bg-gray-50"
            }`}
          >
            {FILTER_TITLES[t]} ({groups ? groups[t].length : 0})
          </button>
        ))}
      </div>

      <div className="rounded-2xl bg-white p-6 shadow-lg">
        <h2 className="text-xl font-bold text-gray-900">{FILTER_TITLES[active]} options</h2>
        <p className="mt-1 text-sm text-gray-500">{HINTS[active]}</p>

        {/* Add / Edit form */}
        <form onSubmit={handleSubmit} className="mt-5 grid gap-3 sm:grid-cols-12">
          <div className={active === "price" ? "sm:col-span-4" : "sm:col-span-8"}>
            <input
              className={inputCls}
              placeholder={active === "price" ? "Label (jaise: Under 50 Lakh)" : "Option ka naam"}
              value={form.label}
              onChange={(e) => setForm({ ...form, label: e.target.value })}
            />
          </div>

          {active === "price" && (
            <>
              <div className="sm:col-span-2">
                <input
                  className={inputCls}
                  type="number"
                  step="any"
                  min="0"
                  placeholder="Min (Lakh)"
                  value={form.min}
                  onChange={(e) => setForm({ ...form, min: e.target.value })}
                />
              </div>
              <div className="sm:col-span-2">
                <input
                  className={inputCls}
                  type="number"
                  step="any"
                  min="0"
                  placeholder="Max (Lakh)"
                  value={form.max}
                  onChange={(e) => setForm({ ...form, max: e.target.value })}
                />
              </div>
            </>
          )}

          <div className="sm:col-span-2">
            <input
              className={inputCls}
              type="number"
              placeholder="Order"
              value={form.sort}
              onChange={(e) => setForm({ ...form, sort: e.target.value })}
            />
          </div>

          <div className="flex gap-2 sm:col-span-2">
            <button
              type="submit"
              disabled={busy}
              className="flex-1 rounded-lg bg-indigo-600 px-3 py-2 font-medium text-white transition hover:bg-indigo-700 disabled:opacity-60"
            >
              {editingId === null ? "Add" : "Update"}
            </button>
            {editingId !== null && (
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setForm(EMPTY);
                }}
                className="rounded-lg border border-gray-300 px-3 py-2 text-gray-700 hover:bg-gray-50"
              >
                ✕
              </button>
            )}
          </div>
        </form>

        {error && <p className="mt-3 text-sm text-red-600">{error}</p>}

        {/* List */}
        <ul className="mt-6 divide-y divide-gray-100">
          {!groups && <li className="py-4 text-gray-500">Loading...</li>}
          {groups && list.length === 0 && (
            <li className="py-4 text-gray-500">Abhi koi option nahi hai. Upar se add karo.</li>
          )}
          {list.map((o) => (
            <li key={o.id} className="flex items-center justify-between gap-3 py-3">
              <div>
                <p className="font-medium text-gray-900">{o.label}</p>
                {active === "price" && (
                  <p className="text-xs text-gray-500">{formatRange(o.min_value, o.max_value)}</p>
                )}
              </div>
              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-400">order {o.sort_order}</span>
                <button
                  onClick={() => startEdit(o)}
                  className="rounded-lg bg-indigo-50 px-3 py-1.5 text-sm font-medium text-indigo-700 hover:bg-indigo-100"
                >
                  Edit
                </button>
                <button
                  onClick={() => handleDelete(o)}
                  className="rounded-lg bg-red-50 px-3 py-1.5 text-sm font-medium text-red-600 hover:bg-red-100"
                >
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
