import { NextResponse } from "next/server";
import { getSessionFromCookies } from "@/lib/auth";

export async function GET() {
  try {
    const session = await getSessionFromCookies();
    if (!session) {
      return NextResponse.json({ user: null }, { status: 401 });
    }
    return NextResponse.json({
      user: {
        role: session.role,
        label: session.label, exp: session.exp,
      },
    }, {headers:{"Cache-Control":"private, no-store"}});
  } catch (err) {
    console.error("Gagal membaca sesi:", err);
    return NextResponse.json({ user: null }, { status: 500 });
  }
}
