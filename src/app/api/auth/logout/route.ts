import { NextResponse } from "next/server"
import { destroySession } from "@/lib/auth"
import { baseUrl } from "@/lib/oauth"

export async function POST(req: Request) {
  await destroySession()
  return NextResponse.redirect(`${baseUrl(req)}/admin/login`, 303)
}
