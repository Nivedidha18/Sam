import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

async function assertAdmin() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.email) return false;
  const user = await prisma.user.findUnique({
    where: { email: session.user.email },
    select: { role: true },
  });
  return user?.role === "admin";
}

export async function GET() {
  if (!await assertAdmin()) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const users = await prisma.user.findMany({
    select: {
      id: true, name: true, email: true, role: true, status: true, createdAt: true,
      subscription: { select: { status: true } },
      _count: { select: { simulations: true } },
    },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json(users);
}

export async function PATCH(req: NextRequest) {
  if (!await assertAdmin()) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const { id, action } = await req.json();
  if (!id || !["approve", "reject"].includes(action)) {
    return NextResponse.json({ error: "id and action (approve|reject) required" }, { status: 400 });
  }
  const updated = await prisma.user.update({
    where: { id },
    data: { status: action === "approve" ? "active" : "rejected" },
    select: { id: true, status: true },
  });
  return NextResponse.json(updated);
}

export async function DELETE(req: NextRequest) {
  if (!await assertAdmin()) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }
  const { id } = await req.json();
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });
  await prisma.user.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
