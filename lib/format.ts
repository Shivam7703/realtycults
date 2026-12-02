// PATH: lib/format.ts
// Pure helpers: server aur client dono jagah chalte hain

const trim = (n: number): string => String(Number(n.toFixed(2)));

/** 15000000 -> "₹1.5 Cr", 8500000 -> "₹85 Lakh" */
export function formatPrice(rupees: number | null | undefined): string {
  if (rupees === null || rupees === undefined || Number.isNaN(rupees)) return '';
  if (rupees >= 10_000_000) return `₹${trim(rupees / 10_000_000)} Cr`;
  if (rupees >= 100_000) return `₹${trim(rupees / 100_000)} Lakh`;
  return `₹${rupees.toLocaleString('en-IN')}`;
}

/** Form me Lakh likhte hain, DB me rupees jaate hain. "85" -> 8500000. Galat/khali -> null */
export function lakhToRupees(lakh: string | number): number | null {
  const n = typeof lakh === 'number' ? lakh : parseFloat(lakh);
  return Number.isFinite(n) && n >= 0 ? Math.round(n * 100_000) : null;
}

export function rupeesToLakh(rupees: number | null | undefined): string {
  return rupees === null || rupees === undefined ? '' : String(Number((rupees / 100_000).toFixed(4)));
}

/** Price range ka readable text: "Under ₹50 Lakh", "₹50 Lakh – ₹1 Cr", "₹5 Cr+" */
export function formatRange(min: number | null, max: number | null): string {
  if (min === null && max !== null) return `Under ${formatPrice(max)}`;
  if (min !== null && max === null) return `${formatPrice(min)}+`;
  if (min !== null && max !== null) return `${formatPrice(min)} – ${formatPrice(max)}`;
  return '';
}

/** Status badge ka color (label ke hisaab se, admin naye status bana de to gray) */
export function statusBadgeClass(label: string | null | undefined): string {
  const l = (label ?? '').toLowerCase();
  if (l.includes('new')) return 'bg-emerald-600 text-white';
  if (l.includes('ready')) return 'bg-sky-600 text-white';
  if (l.includes('ongoing')) return 'bg-amber-500 text-white';
  return 'bg-gray-700 text-white';
}

/** WhatsApp enquiry link. NEXT_PUBLIC_WHATSAPP_NUMBER = country code ke saath, bina + ke (91XXXXXXXXXX) */
export function whatsappLink(title: string, location?: string | null): string {
  const number = (process.env.NEXT_PUBLIC_WHATSAPP_NUMBER ?? '').replace(/\D/g, '');
  const text = `Hi, I am interested in "${title}"${location ? ` (${location})` : ''}. Please share more details.`;
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}
