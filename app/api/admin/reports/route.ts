import { NextRequest, NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/prisma';

async function assertAdmin() {
  const session = await getServerSession(authOptions);
  if (!session?.user) return false;
  const user = await prisma.user.findUnique({
    where: { email: session.user.email! },
    select: { role: true },
  });
  return user?.role === 'admin';
}

export async function GET(req: NextRequest) {
  if (!(await assertAdmin())) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
  }

  const { searchParams } = new URL(req.url);
  const type = searchParams.get('type'); // "degas" | "boiling" | null

  const sims = await prisma.simulation.findMany({
    where: type ? { type } : undefined,
    include: { user: { select: { name: true, email: true } } },
    orderBy: { createdAt: 'desc' },
    take: 100,
  });

  return NextResponse.json(sims);
}
