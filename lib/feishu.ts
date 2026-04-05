import { normalizeNavSites, type NavSite, type RawBitableRecord } from "@/lib/nav-data";

const FEISHU_HOST = "https://open.feishu.cn";

function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) throw new Error(`缺少环境变量 ${name}`);
  return value;
}

async function getTenantAccessToken() {
  const appId = requireEnv("FEISHU_APP_ID");
  const appSecret = requireEnv("FEISHU_APP_SECRET");

  const res = await fetch(`${FEISHU_HOST}/open-apis/auth/v3/tenant_access_token/internal`, {
    method: "POST",
    headers: { "Content-Type": "application/json; charset=utf-8" },
    body: JSON.stringify({
      app_id: appId,
      app_secret: appSecret,
    }),
    cache: "no-store",
  });

  const data = await res.json();
  if (!res.ok || data.code !== 0 || !data.tenant_access_token) {
    throw new Error(`获取 tenant_access_token 失败: ${JSON.stringify(data)}`);
  }
  return data.tenant_access_token as string;
}

export async function getNavSites(): Promise<NavSite[]> {
  const appToken = requireEnv("FEISHU_BITABLE_APP_TOKEN");
  const tableId = requireEnv("FEISHU_BITABLE_TABLE_ID");
  const token = await getTenantAccessToken();

  const allRecords: RawBitableRecord[] = [];
  let pageToken = "";
  let hasMore = true;

  while (hasMore) {
    const url =
      `${FEISHU_HOST}/open-apis/bitable/v1/apps/${appToken}/tables/${tableId}/records?page_size=500` +
      (pageToken ? `&page_token=${encodeURIComponent(pageToken)}` : "");

    const res = await fetch(url, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      next: { revalidate: 300 },
    });

    const data = await res.json();
    if (!res.ok || data.code !== 0) {
      throw new Error(`读取多维表格失败: ${JSON.stringify(data)}`);
    }

    const items = (data?.data?.items ?? []) as RawBitableRecord[];
    allRecords.push(...items);

    hasMore = Boolean(data?.data?.has_more);
    pageToken = (data?.data?.page_token as string) || "";
  }

  return normalizeNavSites(allRecords);
}
