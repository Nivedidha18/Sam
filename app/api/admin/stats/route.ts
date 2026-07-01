import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

async function assertAdmin() {
  const session = await getServerSession(authOptions);
  if (!session?.user) return false;
  const user = await prisma.user.findUnique({
    where: { email: session.user.email! },
    select: { role: true },
  });
  return user?.role === "admin";
}

export async function GET() {
  if (!await assertAdmin()) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const [totalUsers, subscribers, totalSims, degasCount, boilingCount] = await Promise.all([
    prisma.user.count(),
    prisma.subscription.count({ where: { status: "active" } }),
    prisma.simulation.count(),
    prisma.simulation.count({ where: { type: "degas" } }),
    prisma.simulation.count({ where: { type: "boiling" } }),
  ]);

  return NextResponse.json({ totalUsers, subscribers, totalSims, degasCount, boilingCount });
}
