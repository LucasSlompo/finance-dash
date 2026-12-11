import { connection } from "next/server";
import { getCurves, getMacro, getMarket, getNews, REFRESH } from "@/lib/dashboard";
import { Terminal } from "@/components/terminal";

export default async function Page() {
  await connection();
  // Primeira renderização vem do servidor; o cliente depois só faz polling incremental.
  const [market, curves, macro, news] = await Promise.all([getMarket(), getCurves(), getMacro(), getNews()]);
  return <Terminal market={market} curves={curves} macro={macro} news={news} refresh={REFRESH} />;
}
