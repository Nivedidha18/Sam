import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const token = req.nextUrl.searchParams.get("token");
  if (!token) {
    return NextResponse.redirect(new URL("/verify-email?error=missing", req.url));
  }

  const user = await prisma.user.findFirst({
    where: { emailVerifyToken: token },
  });

  if (!user) {
    return NextResponse.redirect(new URL("/verify-email?error=invalid", req.url));
  }

  if (user.emailVerifyExpiry && user.emailVerifyExpiry < new Date()) {
    return NextResponse.redirect(new URL("/verify-email?error=expired", req.url));
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { status: "active", emailVerifyToken: null, emailVerifyExpiry: null },
  });

  return NextResponse.redirect(new URL("/verify-email?success=1", req.url));
}
