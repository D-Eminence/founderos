import { NextAuthOptions, getServerSession } from "next-auth";
import { PrismaAdapter } from "@auth/prisma-adapter";
import CredentialsProvider from "next-auth/providers/credentials";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/prisma";

/**
 * FounderOS Auth.js / NextAuth v4 configuration
 * Compatible with App Router + middleware (JWT strategy)
 */
export const authOptions: NextAuthOptions = {
  adapter: PrismaAdapter(prisma) as any,
  session: {
    strategy: "jwt",
  },
  pages: {
    signIn: "/login",
    error: "/login",
  },
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) return null;

        const email = (credentials.email as string).toLowerCase().trim();
        const password = credentials.password as string;

        const user = await prisma.user.findUnique({
          where: { email },
        });

        if (!user || !user.password || !user.emailVerified) {
          // User doesn't exist or is OAuth-only
          return null;
        }

        const isValid = await bcrypt.compare(password, user.password);
        if (!isValid) return null;

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          image: user.image,
        };
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user, trigger, session }) {
      if (user) {
        token.id = user.id;
      }

      if (token.id) {
        const founder = await prisma.founder.findFirst({
          where: { userId: token.id as string },
          select: {
            id: true,
            hasCompletedOnboarding: true,
            companyId: true,
            name: true,
            currentEquity: true,
            contributionScore: true,
          },
        });

        token.founderId = founder?.id ?? null;
        token.hasCompletedOnboarding = founder?.hasCompletedOnboarding ?? false;
        token.companyId = founder?.companyId ?? null;
        token.founderName = founder?.name ?? null;
        token.currentEquity = founder?.currentEquity ?? null;
        token.contributionScore = founder?.contributionScore ?? null;
      }

      // Allow client-side update after signing the agreement
      if (trigger === "update" && session) {
        token.hasCompletedOnboarding =
          session.hasCompletedOnboarding ?? token.hasCompletedOnboarding;
      }

      return token;
    },

    async session({ session, token }) {
      if (session.user) {
        (session.user as any).id = token.id as string;
        (session as any).founderId = token.founderId;
        (session as any).hasCompletedOnboarding = token.hasCompletedOnboarding;
        (session as any).companyId = token.companyId;
        (session as any).founderName = token.founderName;
        (session as any).currentEquity = token.currentEquity;
        (session as any).contributionScore = token.contributionScore;
      }
      return session;
    },
  },
  secret: process.env.NEXTAUTH_SECRET || process.env.AUTH_SECRET,
};

// Helper for server components / API routes
export function auth() {
  return getServerSession(authOptions);
}
