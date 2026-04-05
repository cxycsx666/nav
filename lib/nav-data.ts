export type RawBitableRecord = {
  record_id: string;
  fields: Record<string, unknown>;
};

export type NavSite = {
  id: string;
  name: string;
  url: string;
  categoryLv1: string;
  categoryLv2: string;
  desc: string;
  icon: string;
  sort: number;
};

const FIELD_KEYS = {
  status: ["status", "\u72b6\u6001"],
  name: ["name", "\u540d\u79f0"],
  url: ["url", "\u94fe\u63a5"],
  categoryLv1: ["category_lv1", "category", "\u5206\u7c7b", "\u4e00\u7ea7\u5206\u7c7b"],
  categoryLv2: ["category_lv2", "\u4e8c\u7ea7\u5206\u7c7b"],
  desc: ["desc", "\u63cf\u8ff0"],
  icon: ["icon", "\u56fe\u6807URL"],
  sort: ["sort", "\u6392\u5e8f"],
};

const OFFLINE_STATUS = new Set(["offline", "\u4e0b\u67b6", "disabled", "0", "false"]);

function toText(value: unknown): string {
  if (value === null || value === undefined) return "";
  if (typeof value === "string") return value.trim();
  if (typeof value === "number" || typeof value === "boolean") return String(value).trim();

  if (Array.isArray(value)) return value.map(toText).join(" ").trim();

  if (typeof value === "object") {
    const obj = value as Record<string, unknown>;
    if (typeof obj.text === "string") return obj.text.trim();
    if (typeof obj.name === "string") return obj.name.trim();
    if (typeof obj.url === "string") return obj.url.trim();
    return "";
  }

  return "";
}

function pickField(fields: Record<string, unknown>, keys: string[]): string {
  for (const key of keys) {
    const val = toText(fields[key]);
    if (val) return val;
  }
  return "";
}

export function normalizeNavSites(records: RawBitableRecord[]): NavSite[] {
  const items: NavSite[] = [];

  for (const record of records) {
    const fields = record.fields ?? {};
    const status = pickField(fields, FIELD_KEYS.status).toLowerCase();

    // Missing status is treated as online; only explicit offline values are filtered out.
    if (status && OFFLINE_STATUS.has(status)) continue;

    const name = pickField(fields, FIELD_KEYS.name);
    const url = pickField(fields, FIELD_KEYS.url);
    if (!name || !url) continue;

    items.push({
      id: record.record_id,
      name,
      url,
      categoryLv1: pickField(fields, FIELD_KEYS.categoryLv1) || "\u672a\u5206\u7c7b",
      categoryLv2: pickField(fields, FIELD_KEYS.categoryLv2),
      desc: pickField(fields, FIELD_KEYS.desc),
      icon: pickField(fields, FIELD_KEYS.icon),
      sort: Number(pickField(fields, FIELD_KEYS.sort) || 999),
    });
  }

  const dedup = new Map<string, NavSite>();
  for (const site of items) {
    if (!dedup.has(site.url)) dedup.set(site.url, site);
  }

  return [...dedup.values()].sort((a, b) => a.sort - b.sort || a.name.localeCompare(b.name, "zh-CN"));
}
