import { NextResponse, type NextRequest } from "next/server";
import { isAuthorized } from "@/lib/basic-auth";

export function proxy(request: NextRequest) {
  const ok = isAuthorized(request.headers.get("authorization"), {
    user: process.env.DASHBOARD_USER,
    password: process.env.DASHBOARD_PASSWORD,
  });
  if (ok) return NextResponse.next();
  return new NextResponse("Acesso restrito", {
    status: 401,
    headers: { "WWW-Authenticate": 'Basic realm="Finance Dash", charset="UTF-8"' },
  });
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico).*)"],
};
