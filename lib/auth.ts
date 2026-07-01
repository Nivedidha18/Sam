import { NextAuthOptions } from "next-auth";
import { PrismaAdapter } from "@auth/prisma-adapter";
import GoogleProvider from "next-auth/providers/google";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { prisma } from "./prisma";
import { rateLimit } from "./rateLimit";

const UKBIC_DOMAIN = "ukbic.co.uk";

export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma) as any,
  session: { strategy: "jwt" },
  pages: {
    signIn: "/login",
    error: "/login",
  },
  providers: [
    GoogleProvider({
      clientId: process.env.GOOGLE_CLIENT_ID ?? "",
      clientSecret: process.env.GOOGLE_CLIENT_SECRET ?? "",
    }),
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;

        const { allowed, retryAfterSec } = rateLimit(
          `signin:${credentials.email.toLowerCase()}`,
          10,
          15 * 60 * 1000,
        );
        if (!allowed) {
          throw new Error(`Too many sign-in attempts. Try again in ${retryAfterSec}s.`);
        }

        const user = await prisma.user.findUnique({ where: { email: credentials.email } });
        if (!user || !user.password) return null;

        const isValid = await bcrypt.compare(credentials.password, user.password);
        if (!isValid) return null;

        if (user.status === "pending_email") {
          throw new Error("VerifyEmail");
        }
        if (user.status === "pending_admin") {
          throw new Error("PendingAdmin");
        }
        if (user.status === "rejected") {
          throw new Error("AccessDenied");
        }

        return { id: user.id, email: user.email, name: user.name, role: user.role };
      },
    }),
  ],
  callbacks: {
    async signIn({ user, account }) {
      // Credentials handled in authorize above
      if (account?.provider === "credentials") return true;

      // Google OAuth: check/enforce domain + status
      if (!user.email) return false;
      const domain = user.email.split("@")[1]?.toLowerCase();
      const isUkbic = domain === UKBIC_DOMAIN;

      const dbUser = await prisma.user.findUnique({ where: { email: user.email } });
      if (!dbUser) return false;

      // If status was never set for this OAuth user, set it now
      if (dbUser.status === "active" && !isUkbic) {
        await prisma.user.update({ where: { id: dbUser.id }, data: { status: "pending_admin" } });
        return "/login?error=PendingAdmin";
      }
      if (dbUser.status === "pending_admin") return "/login?error=PendingAdmin";
      if (dbUser.status === "pending_email") return "/login?error=VerifyEmail";
      if (dbUser.status === "rejected") return "/login?error=AccessDenied";

      return true;
    },
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = (user as any).role ?? "user";
      }
      return token;
    },
    async session({ session, token }) {
      if (session.user) {
        (session.user as any).id = token.id as string;
        (session.user as any).role = token.role as string;
      }
      return session;
    },
  },
};
