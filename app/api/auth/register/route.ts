import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { randomUUID } from "crypto";
import { prisma } from "@/lib/prisma";
import { rateLimit } from "@/lib/rateLimit";
import { sendVerificationEmail } from "@/lib/mail";

const UKBIC_DOMAIN = "ukbic.co.uk";

function getAdminEmails(): string[] {
  return (process.env.ADMIN_EMAILS ?? "")
    .split(",")
    .map(e => e.trim().toLowerCase())
    .filter(Boolean);
}

export async function POST(req: NextRequest) {
  const ip =
    req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ??
    req.headers.get("x-real-ip") ??
    "unknown";
  const { allowed, retryAfterSec } = rateLimit(`register:${ip}`, 5, 15 * 60 * 1000);
  if (!allowed) {
    return NextResponse.json(
      { error: `Too many attempts. Try again in ${retryAfterSec}s.` },
      { status: 429, headers: { "Retry-After": String(retryAfterSec) } },
    );
  }

  try {
    const { name, email, password } = await req.json();

    if (!email || !password) {
      return NextResponse.json({ error: "Email and password required" }, { status: 400 });
    }
    if (password.length < 8) {
      return NextResponse.json({ error: "Password must be at least 8 characters" }, { status: 400 });
    }

    const normalised = email.toLowerCase().trim();
    const domain = normalised.split("@")[1] ?? "";
    const isUkbic = domain === UKBIC_DOMAIN;
    const isPresetAdmin = getAdminEmails().includes(normalised);

    const existing = await prisma.user.findUnique({ where: { email: normalised } });
    if (existing) {
      return NextResponse.json({ error: "Email already registered" }, { status: 409 });
    }

    const hashed = await bcrypt.hash(password, 12);

    if (isPresetAdmin) {
      // Pre-configured admin: active immediately, no verification needed
      await prisma.user.create({
        data: { name, email: normalised, password: hashed, role: "admin", status: "active" },
      });
      return NextResponse.json(
        { message: "Admin account created. You can sign in now." },
        { status: 201 },
      );
    }

    if (isUkbic) {
      // UKBIC staff: email verification required
      const token = randomUUID();
      const expiry = new Date(Date.now() + 24 * 60 * 60 * 1000);
      await prisma.user.create({
        data: {
          name, email: normalised, password: hashed,
          status: "pending_email",
          emailVerifyToken: token,
          emailVerifyExpiry: expiry,
        },
      });
      // Non-blocking — if SMTP isn't set, the link is logged to console
      sendVerificationEmail(normalised, token).catch(() => {});
      return NextResponse.json(
        { message: "Account created. Check your @ukbic.co.uk inbox to verify your email. (Dev: see server console for the link.)" },
        { status: 201 },
      );
    }

    // External email: pending admin approval
    await prisma.user.create({
      data: { name, email: normalised, password: hashed, status: "pending_admin" },
    });
    return NextResponse.json(
      { message: "Account created. An admin will review and approve your access." },
      { status: 201 },
    );
  } catch (err) {
    console.error("[register]", err);
    return NextResponse.json({ error: "Registration failed" }, { status: 500 });
  }
}
