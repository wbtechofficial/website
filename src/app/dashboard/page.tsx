import { MainAmbientLayout } from "@/components/custom/main-ambient-layout";
import { Navbar } from "@/components/shared/navbar";
import { SignOutButton } from "@/components/auth/sign-out-button";
import { requireUser } from "@/lib/auth-session";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const session = await requireUser("/dashboard");

  return (
    <MainAmbientLayout className="min-h-screen flex flex-col">
      <Navbar />
      <main className="container mx-auto flex-1 max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-border/70 bg-card/90 p-8 shadow-sm backdrop-blur-md">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h1 className="text-2xl font-semibold tracking-tight text-foreground">
                Dashboard
              </h1>
              <p className="mt-1 text-sm text-muted-foreground">
                Signed in as {session.user.name} ({session.user.email})
              </p>
            </div>
            <SignOutButton />
          </div>
        </div>
      </main>
    </MainAmbientLayout>
  );
}
