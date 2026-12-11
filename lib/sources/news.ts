import { XMLParser } from "fast-xml-parser";
import { getText } from "@/lib/http";
import type { NewsItem } from "@/lib/types";

const parser = new XMLParser({ ignoreAttributes: false, attributeNamePrefix: "@_" });

type RawItem = { title?: unknown; link?: unknown; pubDate?: unknown; source?: unknown };

function text(v: unknown): string {
  if (v == null) return "";
  if (typeof v === "object" && "#text" in (v as object)) return String((v as { "#text": unknown })["#text"]);
  return String(v);
}

export function parseRss(xml: string, sourceName: string): NewsItem[] {
  const doc = parser.parse(xml);
  const raw = doc?.rss?.channel?.item;
  const items: RawItem[] = Array.isArray(raw) ? raw : raw ? [raw] : [];
  return items.flatMap((it) => {
    let title = text(it.title).trim();
    const link = text(it.link).trim();
    const date = new Date(text(it.pubDate));
    if (!title || !link || Number.isNaN(date.getTime())) return [];
    let source = sourceName;
    const itemSource = text(it.source).trim();
    if (itemSource) {
      source = itemSource;
      const suffix = ` - ${itemSource}`;
      if (title.endsWith(suffix)) title = title.slice(0, -suffix.length).trim();
    }
    return [{ title, link, source, publishedAt: date.toISOString() }];
  });
}

export function mergeNews(lists: NewsItem[][], limit: number): NewsItem[] {
  const seen = new Set<string>();
  return lists
    .flat()
    .sort((a, b) => b.publishedAt.localeCompare(a.publishedAt))
    .filter((n) => {
      const k = n.title.toLowerCase();
      if (seen.has(k)) return false;
      seen.add(k);
      return true;
    })
    .slice(0, limit);
}

export const NEWS_FEEDS = [
  { name: "InfoMoney", url: "https://www.infomoney.com.br/mercados/feed/" },
  {
    name: "Google News",
    url: "https://news.google.com/rss/search?q=Ibovespa+OR+Copom+OR+d%C3%B3lar+OR+juros+OR+infla%C3%A7%C3%A3o+when:1d&hl=pt-BR&gl=BR&ceid=BR:pt-419",
  },
  {
    name: "Google News",
    url: "https://news.google.com/rss/search?q=mercado+financeiro+OR+economia+brasileira+when:1d&hl=pt-BR&gl=BR&ceid=BR:pt-419",
  },
];

export async function fetchNews(limit = 40): Promise<NewsItem[]> {
  const settled = await Promise.allSettled(
    NEWS_FEEDS.map(async (f) => parseRss(await getText(f.url, { retries: 1 }), f.name)),
  );
  const lists = settled.flatMap((s) => (s.status === "fulfilled" ? [s.value] : []));
  if (lists.length === 0) throw new Error("Notícias indisponíveis");
  return mergeNews(lists, limit);
}
