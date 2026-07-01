import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ active: false });

  const userId = (session.user as any).id;
  const sub = await prisma.subscription.findUnique({ where: { userId } });

  return NextResponse.json({
    active: sub?.status === "active",
    status: sub?.status ?? "inactive",
    currentPeriodEnd: sub?.currentPeriodEnd,
  });
}
