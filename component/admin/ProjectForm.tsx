// Path: component/admin/ProjectForm.tsx

"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { FilterGroups, FilterOptionDTO, ProjectDTO } from "@/types/project";
import { formatPrice, lakhToRupees, rupeesToLakh } from "@/lib/format";

type Props = {
  mode: "create" | "edit";
  project?: ProjectDTO;
};

const MAX_IMAGES = 4;
const MAX_BROCHURE_MB = 10;

const inputCls =
  "w-full rounded-lg border border-gray-300 px-4 py-2.5 text-gray-900 outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200";
const labelCls = "mb-1 block text-sm font-medium text-gray-700";

const countCsv = (s: string): number => s.split(",").map((x) => x.trim()).filter(Boolean).length;

export default function ProjectForm({ mode, project }: Props) {
  const router = useRouter();

  const [groups, setGroups] = useState<FilterGroups | null>(null);

  const [title, setTitle] = useState<string>(project?.title ?? "");
  const [locationId, setLocationId] = useState<string>(project?.location ? String(project.location.id) : "");
  const [categoryId, setCategoryId] = useState<string>(project?.category ? String(project.category.id) : "");
  const [statusId, setStatusId] = useState<string>(project?.status ? String(project.status.id) : "");
  const [sizeIds, setSizeIds] = useState<number[]>(project?.sizes.map((s) => s.id) ?? []);
  const [priceLakh, setPriceLakh] = useState<string>(rupeesToLakh(project?.starting_price));
  const [developer, setDeveloper] = useState<string>(project?.developer_name ?? "");
  const [labels, setLabels] = useState<string>(project?.raw.labels ?? "");
  const [values, setValues] = useState<string>(project?.raw.values ?? "");
  const [description, setDescription] = useState<string>(project?.description ?? "");
  const [highlights, setHighlights] = useState<string>(project?.raw.highlights ?? "");
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [brochure, setBrochure] = useState<File | null>(null);
  const [removeBrochure, setRemoveBrochure] = useState<boolean>(false);
  const [error, setError] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    let alive = true;
    fetch("/api/filter-options", { cache: "no-store" })
      .then((r) => r.json() as Promise<{ data?: FilterGroups }>)
      .then((d) => {
        if (alive && d.data) setGroups(d.data);
      })
      .catch(() => {
        if (alive) setError("Filter options load nahi hue");
      });
    return () => {
      alive = false;
    };
  }, []);

  function toggleSize(id: number): void {
    setSizeIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  }

  function handleFiles(e: React.ChangeEvent<HTMLInputElement>): void {
    const list = Array.from(e.target.files ?? []);
    previews.forEach((u) => URL.revokeObjectURL(u));

    if (list.length > MAX_IMAGES) {
      setError(`Maximum ${MAX_IMAGES} images select kar sakte ho`);
      setFiles([]);
      setPreviews([]);
      e.target.value = "";
      return;
    }
    setError("");
    setFiles(list);
    setPreviews(list.map((f) => URL.createObjectURL(f)));
  }

  function handleBrochure(e: React.ChangeEvent<HTMLInputElement>): void {
    const f = e.target.files?.[0] ?? null;
    if (f && (f.type !== "application/pdf" || f.size > MAX_BROCHURE_MB * 1024 * 1024)) {
      setError(`Brochure sirf PDF aur max ${MAX_BROCHURE_MB}MB honi chahiye`);
      e.target.value = "";
      setBrochure(null);
      return;
    }
    setError("");
    setBrochure(f);
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>): Promise<void> {
    e.preventDefault();
    setError("");

    const rupees = lakhToRupees(priceLakh);

    if (!title.trim()) return setError("Title zaroori hai");
    if (!locationId || !categoryId || !statusId) return setError("Location, Category aur Status select karo");
    if (sizeIds.length === 0) return setError("Kam se kam 1 size select karo");
    if (rupees === null || rupees <= 0) return setError("Starting price sahi daalo (Lakh me)");
    if (!developer.trim()) return setError("Developer name zaroori hai");
    if (countCsv(labels) !== countCsv(values)) {
      return setError(`Labels (${countCsv(labels)}) aur Values (${countCsv(values)}) ki count same honi chahiye`);
    }
    if (mode === "create" && (files.length < 1 || files.length > MAX_IMAGES)) {
      return setError(`1 se ${MAX_IMAGES} images select karo`);
    }

    const fd = new FormData();
    fd.append("title", title.trim());
    fd.append("location_id", locationId);
    fd.append("category_id", categoryId);
    fd.append("status_id", statusId);
    fd.append("size_ids", sizeIds.join(","));
    fd.append("starting_price", String(rupees));
    fd.append("developer_name", developer.trim());
    fd.append("labels", labels);
    fd.append("values", values);
    fd.append("description", description);
    fd.append("highlights", highlights);
    files.forEach((f) => fd.append("images", f));
    if (brochure) fd.append("brochure", brochure);
    if (removeBrochure && !brochure) fd.append("remove_brochure", "1");

    const url = mode === "create" ? "/api/projects" : `/api/projects/${project?.id}`;

    setLoading(true);
    try {
      const res = await fetch(url, { method: mode === "create" ? "POST" : "PUT", body: fd });
      if (res.status === 401) {
        router.replace("/admin");
        return;
      }
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) throw new Error(data.error || "Save failed");

      router.replace("/admin/dashboard");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  function renderSelect(
    value: string,
    onChange: (v: string) => void,
    options: FilterOptionDTO[] | undefined,
    placeholder: string
  ) {
    return (
      <select className={inputCls} value={value} onChange={(e) => onChange(e.target.value)}>
        <option value="">{placeholder}</option>
        {(options ?? []).map((o) => (
          <option key={o.id} value={String(o.id)}>
            {o.label}
          </option>
        ))}
      </select>
    );
  }

  const noOptions =
    groups && (!groups.location.length || !groups.category.length || !groups.size.length || !groups.status.length);

  return (
    <form
      onSubmit={handleSubmit}
      className="mx-auto w-full max-w-3xl space-y-6 rounded-2xl bg-white p-6 shadow-lg sm:p-8"
    >
      <h1 className="text-2xl font-bold text-gray-900">
        {mode === "create" ? "Add New Project" : "Edit Project"}
      </h1>

      {noOptions && (
        <p className="rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
          Kuch filter options (location / category / size / status) abhi add nahi hain. Pehle{" "}
          <Link href="/admin/dashboard/filters" className="font-semibold underline">
            Manage Filters
          </Link>{" "}
          me add karo.
        </p>
      )}

      <div>
        <label className={labelCls}>Project Name</label>
        <input
          className={inputCls}
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="CR Park H Block - 233 Yards Corner Plot"
          required
        />
      </div>

      {/* ---- Filter wali details ---- */}
      <div className="grid gap-6 md:grid-cols-3">
        <div>
          <label className={labelCls}>Location</label>
          {renderSelect(locationId, setLocationId, groups?.location, "Select location")}
        </div>
        <div>
          <label className={labelCls}>Property Category</label>
          {renderSelect(categoryId, setCategoryId, groups?.category, "Select category")}
        </div>
        <div>
          <label className={labelCls}>Project Status</label>
          {renderSelect(statusId, setStatusId, groups?.status, "Select status")}
        </div>
      </div>

      <div>
        <label className={labelCls}>Available Sizes</label>
        <div className="flex flex-wrap gap-3">
          {(groups?.size ?? []).map((o) => (
            <label
              key={o.id}
              className={`flex cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-sm ${
                sizeIds.includes(o.id) ? "border-indigo-500 bg-indigo-50 text-indigo-700" : "border-gray-300 text-gray-700"
              }`}
            >
              <input
                type="checkbox"
                className="accent-indigo-600"
                checked={sizeIds.includes(o.id)}
                onChange={() => toggleSize(o.id)}
              />
              {o.label}
            </label>
          ))}
          {groups && groups.size.length === 0 && <span className="text-sm text-gray-400">Koi size option nahi hai</span>}
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <div>
          <label className={labelCls}>
            Starting Price <span className="text-gray-400">(Lakh me, jaise 85 ya 150)</span>
          </label>
          <input
            className={inputCls}
            type="number"
            step="any"
            min="0"
            value={priceLakh}
            onChange={(e) => setPriceLakh(e.target.value)}
            placeholder="150"
          />
          {lakhToRupees(priceLakh) ? (
            <p className="mt-1 text-xs text-gray-500">Dikhega: {formatPrice(lakhToRupees(priceLakh))}</p>
          ) : null}
        </div>
        <div>
          <label className={labelCls}>Developer Name</label>
          <input
            className={inputCls}
            value={developer}
            onChange={(e) => setDeveloper(e.target.value)}
            placeholder="CITYSPACE"
          />
        </div>
      </div>

      {/* ---- Detail page ke liye ---- */}
      <div className="grid gap-6 md:grid-cols-2">
        <div>
          <label className={labelCls}>
            Labels <span className="text-gray-400">(optional, comma se alag) - {countCsv(labels)}</span>
          </label>
          <textarea
            className={inputCls}
            rows={3}
            value={labels}
            onChange={(e) => setLabels(e.target.value)}
            placeholder="Area,Plot Type"
          />
        </div>
        <div>
          <label className={labelCls}>
            Values <span className="text-gray-400">(optional, comma se alag) - {countCsv(values)}</span>
          </label>
          <textarea
            className={inputCls}
            rows={3}
            value={values}
            onChange={(e) => setValues(e.target.value)}
            placeholder="233 Yards,Corner / North East"
          />
        </div>
      </div>

      <div>
        <label className={labelCls}>Description</label>
        <textarea
          className={inputCls}
          rows={5}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Project ki description..."
        />
      </div>

      <div>
        <label className={labelCls}>
          Highlights <span className="text-gray-400">(comma se alag) - {countCsv(highlights)}</span>
        </label>
        <textarea
          className={inputCls}
          rows={3}
          value={highlights}
          onChange={(e) => setHighlights(e.target.value)}
          placeholder="Corner plot,Modern elevation,Near markets and schools"
        />
      </div>

      {/* ---- Images ---- */}
      <div>
        <label className={labelCls}>
          Project Photographs <span className="text-gray-400">(1 se {MAX_IMAGES}, JPG/PNG/WEBP, max 5MB each)</span>
        </label>
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          onChange={handleFiles}
          className="block w-full text-sm text-gray-600 file:mr-4 file:rounded-lg file:border-0 file:bg-indigo-50 file:px-4 file:py-2 file:font-medium file:text-indigo-700 hover:file:bg-indigo-100"
        />

        {mode === "edit" && previews.length === 0 && project && project.images.length > 0 && (
          <div className="mt-3">
            <p className="mb-2 text-xs text-gray-500">
              Current images (naye select karoge to ye sab replace ho jayengi):
            </p>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              {project.images.map((src) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={src} src={src} alt="" className="h-24 w-full rounded-lg object-cover" />
              ))}
            </div>
          </div>
        )}

        {previews.length > 0 && (
          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {previews.map((src) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={src} src={src} alt="" className="h-24 w-full rounded-lg object-cover" />
            ))}
          </div>
        )}
      </div>

      {/* ---- Brochure ---- */}
      <div>
        <label className={labelCls}>
          Brochure <span className="text-gray-400">(optional, PDF, max {MAX_BROCHURE_MB}MB)</span>
        </label>
        <input
          type="file"
          accept="application/pdf"
          onChange={handleBrochure}
          className="block w-full text-sm text-gray-600 file:mr-4 file:rounded-lg file:border-0 file:bg-indigo-50 file:px-4 file:py-2 file:font-medium file:text-indigo-700 hover:file:bg-indigo-100"
        />
        {mode === "edit" && project?.brochure && !brochure && (
          <div className="mt-2 flex flex-wrap items-center gap-4 text-sm">
            <a href={project.brochure} target="_blank" rel="noopener noreferrer" className="text-indigo-600 underline">
              Current brochure dekho
            </a>
            <label className="flex items-center gap-2 text-gray-600">
              <input
                type="checkbox"
                className="accent-red-600"
                checked={removeBrochure}
                onChange={(e) => setRemoveBrochure(e.target.checked)}
              />
              Brochure hata do
            </label>
          </div>
        )}
      </div>

      {error && <p className="text-sm text-red-600">{error}</p>}

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={loading}
          className="rounded-lg bg-indigo-600 px-6 py-2.5 font-medium text-white transition hover:bg-indigo-700 disabled:opacity-60"
        >
          {loading ? "Saving..." : mode === "create" ? "Create Project" : "Save Changes"}
        </button>
        <button
          type="button"
          onClick={() => router.back()}
          className="rounded-lg border border-gray-300 px-6 py-2.5 font-medium text-gray-700 transition hover:bg-gray-50"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}
