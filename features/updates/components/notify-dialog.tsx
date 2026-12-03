"use client";

import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { EmailSignupForm } from "@/features/updates/components/email-signup-form";

/** Store › Coming soon "Notify me" (O/Button/Outline). The dialog is designed (not in Figma): title, one email field, submit. */
export function NotifyDialog() {
  return (
    <Dialog>
      <DialogTrigger asChild>
        <Button variant="outline" className="w-full shrink-0 md:w-auto">
          Notify me
        </Button>
      </DialogTrigger>
      <DialogContent closeLabel="Close">
        <div className="flex flex-col gap-2 pe-8">
          <p className="text-overline-sm text-primary">Coming soon</p>
          <DialogTitle className="text-title-md">Healthy products for active days</DialogTitle>
          <DialogDescription className="text-body-sm text-muted-foreground">
            Leave your email and we&rsquo;ll tell you when the range launches. One email, no spam.
          </DialogDescription>
        </div>
        <EmailSignupForm list="healthy-range" />
      </DialogContent>
    </Dialog>
  );
}
