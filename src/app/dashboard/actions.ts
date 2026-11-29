"use server";

import { requireActionSession } from "@/lib/auth-session";

export async function getProtectedProfileSummary() {
  const session = await requireActionSession();

  return {
    id: session.user.id,
    name: session.user.name,
    email: session.user.email,
    emailVerified: session.user.emailVerified,
  };
}
