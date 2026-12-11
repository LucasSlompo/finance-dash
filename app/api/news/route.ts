import { getNews } from "@/lib/dashboard";

export async function GET() {
  return Response.json(await getNews(), { headers: { "Cache-Control": "no-store" } });
}
