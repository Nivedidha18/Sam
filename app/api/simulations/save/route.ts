import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const { type, title, params, result } = await req.json();
    if (!type || !title) {
      return NextResponse.json({ error: "type and title required" }, { status: 400 });
    }

    const userId = (session.user as { id?: string }).id;
    if (!userId) {
      return NextResponse.json({ error: "No user id in session" }, { status: 400 });
    }

    const sim = await prisma.simulation.create({
      data: {
        userId,
        name: title,
        type,
        parameters: JSON.stringify(params ?? {}),
        results: JSON.stringify(result ?? {}),
        status: "complete",
      },
    });

    return NextResponse.json({ id: sim.id }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to save" }, { status: 500 });
  }
}
