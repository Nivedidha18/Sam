import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { stripe } from "@/lib/stripe";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const { sessionId } = await req.json();
  if (!sessionId) return NextResponse.json({ error: "Missing session_id" }, { status: 400 });

  const userId = (session.user as any).id;

  const checkoutSession = await stripe.checkout.sessions.retrieve(sessionId, {
    expand: ["subscription"],
  });

  if (checkoutSession.payment_status !== "paid") {
    return NextResponse.json({ error: "Payment not completed" }, { status: 400 });
  }

  const sub = checkoutSession.subscription as any;
  await prisma.subscription.upsert({
    where: { userId },
    create: {
      userId,
      stripeCustomerId: checkoutSession.customer as string,
      stripeSubscriptionId: sub?.id ?? null,
      stripePriceId: sub?.items?.data[0]?.price?.id ?? null,
      status: "active",
      currentPeriodStart: sub?.current_period_start ? new Date(sub.current_period_start * 1000) : null,
      currentPeriodEnd: sub?.current_period_end ? new Date(sub.current_period_end * 1000) : null,
    },
    update: {
      stripeSubscriptionId: sub?.id ?? undefined,
      stripePriceId: sub?.items?.data[0]?.price?.id ?? undefined,
      status: "active",
      currentPeriodStart: sub?.current_period_start ? new Date(sub.current_period_start * 1000) : undefined,
      currentPeriodEnd: sub?.current_period_end ? new Date(sub.current_period_end * 1000) : undefined,
    },
  });

  return NextResponse.json({ ok: true });
}
