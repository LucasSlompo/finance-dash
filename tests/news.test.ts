import fs from "node:fs";
import path from "node:path";
import { parseRss, mergeNews } from "@/lib/sources/news";

const xml = fs.readFileSync(path.join(__dirname, "fixtures/rss-infomoney.xml"), "utf8");

describe("parseRss", () => {
  it("extrai título, link, data ISO e fonte; de todos os itens", () => {
    const items = parseRss(xml, "InfoMoney");
    expect(items.length).toBe(3);
    expect(items[0].source).toBe("InfoMoney");
    expect(items[0].link).toMatch(/^https:\/\//);
    expect(items[0].publishedAt).toBe("2026-12-11T13:30:00.000Z");
  });

  it("separa a fonte do título no padrão do Google News", () => {
    const g = `<rss><channel><item><title>Copom mantém Selic - Valor Econômico</title><link>https://x/1</link><pubDate>Fri, 11 Dec 2026 12:00:00 GMT</pubDate><source url="https://valor.globo.com">Valor Econômico</source></item></channel></rss>`;
    const [it] = parseRss(g, "Google News");
    expect(it.title).toBe("Copom mantém Selic");
    expect(it.source).toBe("Valor Econômico");
  });
});

describe("mergeNews", () => {
  it("ordena do mais recente, remove títulos duplicados e limita", () => {
    const a = { title: "A", link: "1", source: "s", publishedAt: "2026-12-11T10:00:00.000Z" };
    const b = { title: "B", link: "2", source: "s", publishedAt: "2026-12-11T12:00:00.000Z" };
    const a2 = { ...a, link: "3" };
    const out = mergeNews([[a, b], [a2]], 10);
    expect(out.map((x) => x.title)).toEqual(["B", "A"]);
    expect(mergeNews([[a, b]], 1)).toHaveLength(1);
  });
});

describe("parseRss com itens incompletos", () => {
  it("ignora itens sem título ou com data inválida", () => {
    const x = `<rss><channel><item><link>https://x</link><pubDate>Fri, 11 Dec 2026 12:00:00 GMT</pubDate></item><item><title>T</title><link>https://y</link><pubDate>ontem</pubDate></item></channel></rss>`;
    expect(parseRss(x, "s")).toEqual([]);
  });
});
