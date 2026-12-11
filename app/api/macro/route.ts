import { getMacro } from "@/lib/dashboard";

export async function GET() {
  return Response.json(await getMacro(), { headers: { "Cache-Control": "no-store" } });
}
