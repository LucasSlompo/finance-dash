import { getMarket } from "@/lib/dashboard";

export async function GET() {
  return Response.json(await getMarket(), { headers: { "Cache-Control": "no-store" } });
}
