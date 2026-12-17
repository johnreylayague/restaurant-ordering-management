import "server-only";
import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import { nextCookies } from "better-auth/next-js";
import { prisma } from "@/lib/prisma";
import { serverEnv } from "@/lib/env";
import { ROLE_SLUGS } from "@/features/authentication/constants/permissions.constants";

export const auth = betterAuth({
  database: prismaAdapter(prisma, {
    provider: "mysql",
  }),
  databaseHooks: {
    user: {
      create: {
        after: async (user) => {
          const customerRole = await prisma.role.findUnique({
            where: { slug: ROLE_SLUGS.CUSTOMER },
            select: { id: true },
          });
          if (!customerRole) {
            return;
          }
          await prisma.userRole.upsert({
            where: {
              userId_roleId: {
                userId: user.id,
                roleId: customerRole.id,
              },
            },
            update: {},
            create: {
              userId: user.id,
              roleId: customerRole.id,
            },
          });
        },
      },
    },
  },
  secret: serverEnv.BETTER_AUTH_SECRET,
  baseURL: serverEnv.BETTER_AUTH_URL,
  trustedOrigins: [serverEnv.BETTER_AUTH_URL],
  emailAndPassword: {
    enabled: true,
    minPasswordLength: 8,
    maxPasswordLength: 128,
  },
  session: {
    expiresIn: 60 * 60 * 24 * 7, // 7 days
    updateAge: 60 * 60 * 24, // refresh daily
    cookieCache: {
      enabled: true,
      maxAge: 60 * 5,
    },
  },
  advanced: {
    cookiePrefix: "kusina",
    useSecureCookies: serverEnv.BETTER_AUTH_URL.startsWith("https://"),
  },
  plugins: [nextCookies()],
});

export type AuthSession = typeof auth.$Infer.Session;
