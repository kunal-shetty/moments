import { NextResponse } from "next/server"
import { getSession } from "@/lib/auth"

export async function GET() {
  const session = await getSession()

  if (!session) {
    return NextResponse.json({ user: null })
  }

  // TODO: Fetch user from database using session.userId
  // const user = await db.query.users.findFirst({ where: eq(users.id, session.userId) })

  // For now, return a placeholder user structure
  return NextResponse.json({
    user: {
      id: session.userId,
      email: session.userId,
      username: session.userId.split("@")[0],
      display_name: session.userId.split("@")[0],
      avatar_url: null,
      bio: null,
      mood: null,
      mood_updated_at: null,
      last_seen: new Date().toISOString(),
      is_online: true,
      created_at: new Date().toISOString(),
    },
  })
}
