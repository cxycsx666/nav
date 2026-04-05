"use client";

import { useMemo, useState } from "react";
import type { NavSite } from "@/lib/nav-data";

type Props = {
  sites: NavSite[];
  error?: string;
};

type CopyState = "idle" | "copied" | "failed";

const WX_ID = "wanzhuancode";
const WX_TEXT = "\u6dfb\u52a0\u9648\u5e08\u5144 wanzhuancode";
const DOC_LINK =
  "https://mall.bilibili.com/neul-next/detailuniversal/detail.html?page=detailuniversal_detail&itemsId=40577509&loadingShow=1&noTitleBar=1#noReffer=true&msource=merchant_share";

export default function NavClient({ sites, error }: Props) {
  const [query, setQuery] = useState("");
  const [copyState, setCopyState] = useState<CopyState>("idle");

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return sites;
    return sites.filter((s) =>
      [s.name, s.desc, s.categoryLv1, s.categoryLv2].join(" ").toLowerCase().includes(q),
    );
  }, [query, sites]);

  const groups = useMemo(() => {
    const map = new Map<string, NavSite[]>();
    for (const site of filtered) {
      const key = site.categoryLv1 || "\u672a\u5206\u7c7b";
      if (!map.has(key)) map.set(key, []);
      map.get(key)!.push(site);
    }
    return [...map.entries()].sort((a, b) => {
      if (a[0] === "\u672a\u5206\u7c7b") return 1;
      if (b[0] === "\u672a\u5206\u7c7b") return -1;
      return a[0].localeCompare(b[0], "zh-CN");
    });
  }, [filtered]);

  async function copyWx() {
    try {
      await navigator.clipboard.writeText(WX_ID);
      setCopyState("copied");
    } catch {
      setCopyState("failed");
    }
    setTimeout(() => setCopyState("idle"), 1200);
  }

  return (
    <main className="container">
      <header className="hero">
        <div className="hero-top">
          <h1>{"AI\u5bfc\u822a\u7f51\u7ad9"}</h1>
          <div className="wx-pill">
            <span>{WX_TEXT}</span>
            <button type="button" className="wx-copy" onClick={copyWx}>
              {copyState === "copied"
                ? "\u5df2\u590d\u5236"
                : copyState === "failed"
                  ? "\u590d\u5236\u5931\u8d25"
                  : "\u590d\u5236"}
            </button>
          </div>
        </div>
        <a className="doc-link" href={DOC_LINK} target="_blank" rel="noreferrer">
          {"2026AI\u5e94\u7528\u5b9e\u6218\u6587\u6863"}
        </a>
        <input
          className="search"
          placeholder={"\u641c\u7d22\u7ad9\u70b9\u3001\u63cf\u8ff0\u3001\u5206\u7c7b"}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </header>

      {error ? <p className="error">{"\u6570\u636e\u52a0\u8f7d\u5931\u8d25"}</p> : null}

      {groups.length === 0 ? <p className="empty">{"\u6ca1\u6709\u5339\u914d\u7ed3\u679c"}</p> : null}

      <div className="sections">
        {groups.map(([category, list]) => (
          <section key={category}>
            <h2>{category}</h2>
            <div className="grid">
              {list.map((site) => (
                <a key={site.id} className="card" href={site.url} target="_blank" rel="noreferrer">
                  <div className="card-title">
                    {site.icon ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={site.icon} alt="" />
                    ) : (
                      <span className="dot" />
                    )}
                    <strong>{site.name}</strong>
                  </div>
                  {site.desc ? <p>{site.desc}</p> : null}
                  {site.categoryLv2 ? <small>{site.categoryLv2}</small> : null}
                </a>
              ))}
            </div>
          </section>
        ))}
      </div>
    </main>
  );
}
