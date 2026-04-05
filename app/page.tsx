import NavClient from "@/components/nav-client";
import { getNavSites } from "@/lib/feishu";

export const revalidate = 300;

export default async function Page() {
  try {
    const sites = await getNavSites();
    return <NavClient sites={sites} />;
  } catch {
    return <NavClient sites={[]} error="load_failed" />;
  }
}
