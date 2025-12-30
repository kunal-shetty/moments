import { NextResponse } from "next/server"
import { Resend } from "resend"
import crypto from "crypto"

export const runtime = "nodejs" // IMPORTANT

const resend = new Resend(process.env.RESEND_API_KEY!)

export async function POST(request: Request) {
  try {
    const { email } = await request.json()

    if (!email || typeof email !== "string" || !email.includes("@")) {
      return NextResponse.json(
        { error: "Valid email is required" },
        { status: 400 }
      )
    }

    // Generate secure token
    const token = crypto.randomUUID()

    const baseUrl =
      process.env.NEXT_PUBLIC_APP_URL?.replace(/\/$/, "") ||
      "http://localhost:3000"

    const magicLink = `${baseUrl}/api/auth/verify?token=${token}&email=${encodeURIComponent(
      email
    )}`

    // DEV MODE (no email sending)
    if (!process.env.RESEND_API_KEY) {
      console.log("Magic link (dev mode):", magicLink)
      return NextResponse.json({
        success: true,
        message: "Magic link logged to console (dev mode)",
      })
    }

    await resend.emails.send({
      from: "Vibe <onboarding@resend.dev>", // safe default
      to: email,
      subject: "Sign in to Vibe",
      html: `
        <div style="font-family: system-ui, sans-serif; max-width: 420px; margin: 0 auto; padding: 40px 20px;">
          <h1 style="font-size: 24px; font-weight: 600; margin-bottom: 16px;">
            Sign in to Vibe
          </h1>
          <p style="color: #555; margin-bottom: 24px;">
            Click the button below to sign in. This link expires in 15 minutes.
          </p>
          <a
            href="${magicLink}"
            style="
              display: inline-block;
              background: #6366f1;
              color: white;
              padding: 12px 24px;
              border-radius: 8px;
              text-decoration: none;
              font-weight: 500;
            "
          >
            Sign in to Vibe
          </a>
          <p style="color: #888; font-size: 13px; margin-top: 24px;">
            If you didn’t request this email, you can safely ignore it.
          </p>
        </div>
      `,
    })

    return NextResponse.json({ success: true })
  } catch (error) {
    console.error("Magic link error:", error)
    return NextResponse.json(
      { error: "Failed to send magic link" },
      { status: 500 }
    )
  }
}
