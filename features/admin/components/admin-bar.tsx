"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { LayoutTemplate, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useSignOut } from "@/hooks/api/auth/use-sign-in";

/** The admin's own bar: where you are, the way to the page editor, and sign out (mirrors the editor's bar). */
export function AdminBar() {
  const router = useRouter();
  const signOut = useSignOut();

  async function handleSignOut() {
    await signOut.mutateAsync().catch(() => null);
    router.replace("/");
    router.refresh();
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border pbs-4 pbe-4">
      <Link href="/admin" className="text-label-md hover:underline underline-offset-4">
        Outlanders admin
      </Link>
      <div className="flex items-center gap-2">
        <Button asChild variant="outline" size="sm">
          <Link href="/edit">
            <LayoutTemplate aria-hidden="true" className="size-4" />
            Edit pages
          </Link>
        </Button>
        <Button variant="ghost" size="sm" onClick={handleSignOut} disabled={signOut.isPending}>
          <LogOut aria-hidden="true" className="size-4" />
          Sign out
        </Button>
      </div>
    </div>
  );
}
