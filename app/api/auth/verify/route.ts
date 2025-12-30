import { NextResponse } from "next/server"
import { createSession } from "@/lib/auth"

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url)
    const token = searchParams.get("token")
    const email = searchParams.get("email")

    if (!token || !email) {
      return NextResponse.redirect(new URL("/login?error=invalid_link", request.url))
    }

    // TODO: Verify token from database
    // const magicLink = await db.query.magic_links.findFirst({ where: eq(magic_links.token, token) })
    // if (!magicLink || magicLink.expires_at < new Date() || magicLink.email !== email) {
    //   return NextResponse.redirect(new URL("/login?error=expired_link", request.url))
    // }

    // TODO: Get or create user from database
    // let user = await db.query.users.findFirst({ where: eq(users.email, email) })
    // if (!user) {
    //   user = await db.insert(users).values({ email, username: email.split("@")[0] }).returning()
    // }

    // For now, use email as placeholder user ID
    const userId = email

    await createSession(userId)

    // TODO: Delete used magic link
    // await db.delete(magic_links).where(eq(magic_links.token, token))

    return NextResponse.redirect(new URL("/chats", request.url))
  } catch (error) {
    console.error("Failed to verify magic link:", error)
    return NextResponse.redirect(new URL("/login?error=verification_failed", request.url))
  }
}
