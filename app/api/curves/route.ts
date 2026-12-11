import { getCurves } from "@/lib/dashboard";

export async function GET() {
  return Response.json(await getCurves(), { headers: { "Cache-Control": "no-store" } });
}
