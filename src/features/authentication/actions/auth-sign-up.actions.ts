"use server";

import { headers } from "next/headers";
import { APIError } from "better-auth/api";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { ROLE_SLUGS } from "@/features/authentication/constants/permissions.constants";
import {
  signUpSchema,
  type SignUpInput,
} from "@/features/authentication/schemas/auth.schema";

export async function signUpCustomerAction(
  input: SignUpInput,
): Promise<{ ok: true } | { ok: false; error: string }> {
  const parsed = signUpSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Invalid sign-up details.",
    };
  }

  try {
    const result = await auth.api.signUpEmail({
      body: {
        name: parsed.data.name,
        email: parsed.data.email,
        password: parsed.data.password,
      },
      headers: await headers(),
    });

    if (result?.user?.id) {
      const customerRole = await prisma.role.findUnique({
        where: { slug: ROLE_SLUGS.CUSTOMER },
        select: { id: true },
      });

      if (customerRole) {
        await prisma.userRole.upsert({
          where: {
            userId_roleId: {
              userId: result.user.id,
              roleId: customerRole.id,
            },
          },
          update: {},
          create: {
            userId: result.user.id,
            roleId: customerRole.id,
          },
        });
      }
    }

    return { ok: true };
  } catch (error) {
    if (error instanceof APIError) {
      return {
        ok: false,
        error: error.message || "Could not create account.",
      };
    }

    return {
      ok: false,
      error: "Could not create account.",
    };
  }
}
