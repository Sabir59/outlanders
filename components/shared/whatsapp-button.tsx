"use client";

import { useId, useState } from "react";
import Link from "next/link";
import { MessageCircle } from "lucide-react";
import { Button, ButtonArrow } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { publicEnv } from "@/lib/env";
import { cn } from "@/lib/utils";
import { whatsAppLink } from "@/lib/whatsapp";

type WhatsAppButtonProps = {
  label: string;
  message: string;
  /** Why the button can't be used yet (a required option, sold out); shown under it and announced. */
  blockedReason?: string;
  /** Where "keep browsing" goes after the confirmation. */
  continueHref: string;
  continueLabel: string;
  onSent?: () => void;
  /** Confirmation copy; defaults to the order wording. */
  confirmTitle?: string;
  confirmCopy?: string;
  className?: string;
};

/**
 * The checkout action: a real wa.me link opened in a new tab, then a confirmation so the journey
 * doesn't end in a dead state (brief §6). Without a configured number it says so instead of linking nowhere.
 */
export function WhatsAppButton({
  label,
  message,
  blockedReason,
  continueHref,
  continueLabel,
  onSent,
  confirmTitle = "Your order is ready in WhatsApp",
  confirmCopy = "Press send to place it. Our organiser replies to confirm pickup or delivery and payment.",
  className,
}: WhatsAppButtonProps) {
  const [confirmed, setConfirmed] = useState(false);
  const href = whatsAppLink(publicEnv.NEXT_PUBLIC_WHATSAPP_NUMBER, message);
  const reason = blockedReason ?? (href ? undefined : "Ordering on WhatsApp isn't available yet — please check back soon.");
  const reasonId = useId();

  return (
    <div className={cn("flex flex-col gap-3", className)}>
      {href && !reason ? (
        <Button asChild size="lg" className="w-full">
          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => {
              setConfirmed(true);
              onSent?.();
            }}
          >
            {label}
            <ButtonArrow />
            <span className="sr-only">(opens WhatsApp in a new tab)</span>
          </a>
        </Button>
      ) : (
        <Button size="lg" className="w-full" disabled aria-describedby={reasonId}>
          {label}
          <ButtonArrow />
        </Button>
      )}
      {reason ? (
        <p id={reasonId} role="status" className="text-label-sm text-muted-foreground">
          {reason}
        </p>
      ) : null}

      <Dialog open={confirmed} onOpenChange={setConfirmed}>
        <DialogContent>
          <span className="flex size-12 items-center justify-center rounded-full bg-muted text-forest">
            <MessageCircle aria-hidden="true" className="size-6" />
          </span>
          <div className="flex flex-col gap-2">
            <DialogTitle className="text-title-md">{confirmTitle}</DialogTitle>
            <DialogDescription className="text-body-md text-muted-foreground">{confirmCopy}</DialogDescription>
          </div>
          <div className="flex flex-col gap-3 sm:flex-row">
            <Button asChild>
              <Link href={continueHref} onClick={() => setConfirmed(false)}>
                {continueLabel}
                <ButtonArrow />
              </Link>
            </Button>
            {href ? (
              <Button asChild variant="outline">
                <a href={href} target="_blank" rel="noopener noreferrer">
                  Open WhatsApp again
                </a>
              </Button>
            ) : null}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
