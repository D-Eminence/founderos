import { DefaultSession } from "next-auth";

declare module "next-auth" {
  interface Session {
    user: {
      id: string;
    } & DefaultSession["user"];
    founderId?: string | null;
    hasCompletedOnboarding?: boolean;
    companyId?: string | null;
    founderName?: string | null;
    currentEquity?: number | null;
    contributionScore?: number | null;
  }
}

declare module "next-auth/jwt" {
  interface JWT {
    id?: string;
    founderId?: string | null;
    hasCompletedOnboarding?: boolean;
    companyId?: string | null;
    founderName?: string | null;
    currentEquity?: number | null;
    contributionScore?: number | null;
  }
}
