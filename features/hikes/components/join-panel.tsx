"use client";

import { useState } from "react";
import { WhatsAppButton } from "@/components/shared/whatsapp-button";
import { QuantityStepper } from "@/components/ui/quantity-stepper";
import { formatRupees } from "@/lib/format";
import { cn } from "@/lib/utils";
import { buildJoinMessage, priceLine } from "@/lib/whatsapp";

type JoinPanelProps = {
  title: string;
  kindLabel?: string;
  when: string;
  url: string;
  unitPrice?: number;
  /** Most places one request can ask for (places left, or the per-request cap). 0 = full. */
  maxPlaces: number;
  /** Absent when no limit is set: nothing is shown. */
  availabilityLabel?: string;
  limited: boolean;
};

/**
 * Hike detail › Join: places stepper, running price and "Join on WhatsApp" — the product page's order pattern
 * applied to activities (designed, not in Figma). The place count is a selection, not a form.
 */
export function JoinPanel({ title, kindLabel, when, url, unitPrice, maxPlaces, availabilityLabel, limited }: JoinPanelProps) {
  const [places, setPlaces] = useState(1);
  const full = maxPlaces === 0;
  const message = buildJoinMessage({ title, kindLabel, when, places, unitPrice, url });

  return (
    <div className="flex flex-col gap-6 rounded-sm border border-border bg-surface p-6 md:p-8">
      {unitPrice !== undefined || availabilityLabel ? (
        <div className="flex items-end justify-between gap-4">
          {unitPrice !== undefined ? (
            <div className="flex flex-col">
              <span className="text-price-lg">{formatRupees(unitPrice)}</span>
              <span className="text-ui-sm text-muted-foreground">per person</span>
            </div>
          ) : null}
          {availabilityLabel ? (
            <span className={limited ? "ms-auto text-label-sm text-primary" : "ms-auto text-label-sm text-muted-foreground"}>{availabilityLabel}</span>
          ) : null}
        </div>
      ) : null}

      {full ? null : (
        <div className={cn("flex items-center justify-between gap-4", (unitPrice !== undefined || availabilityLabel) && "border-t border-border pbs-6")}>
          <span id="places-label" className="text-label-sm">
            Places
          </span>
          <QuantityStepper label="Places" value={places} onChange={setPlaces} max={maxPlaces} />
        </div>
      )}

      {unitPrice !== undefined && places > 1 ? (
        <p className="flex justify-between text-ui-md">
          <span className="text-muted-foreground">Total</span>
          <span className="text-price">{priceLine(unitPrice, places)}</span>
        </p>
      ) : null}

      <WhatsAppButton
        label={full ? "Fully booked" : "Join on WhatsApp"}
        message={message}
        blockedReason={full ? "This one is full. Check the calendar for the next date." : undefined}
        continueHref="/hikes"
        continueLabel="See more hikes"
        confirmTitle="Your request is ready in WhatsApp"
        confirmCopy="Press send to ask for your places. We reply with the meeting point, timing and how to pay."
      />
      <p className="text-caption text-muted-foreground">
        Opens WhatsApp with your request written out. Nothing is booked until we confirm.
      </p>
    </div>
  );
}
