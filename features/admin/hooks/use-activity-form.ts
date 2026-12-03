"use client";

import { useEffect } from "react";
import type { Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import type { ActivityKind, GradeLevel } from "@/content/activities";
import { useCatalogueForm } from "@/features/admin/hooks/use-catalogue-form";
import { suggestActivityCode, suggestSlug } from "@/features/admin/lib/suggest";
import { activityKinds, activityRecordSchema, type ActivityRecordValues, type CatalogueStatus, type StoredActivity } from "@/lib/catalogue";

/** What the inputs hold: text everywhere (numbers and dates included); the schema turns it into a record. */
export type ActivityFormValues = {
  code: string;
  slug: string;
  status: CatalogueStatus;
  kind: ActivityKind;
  kindLabel: string;
  title: string;
  date: string;
  endDate: string;
  season: string;
  time: string;
  place: string;
  duration: string;
  meta: string;
  spec: string;
  /** "" = no grade shown. */
  grade: GradeLevel | "";
  price: string;
  placesLeft: string;
};

export function toActivityFormValues(item?: StoredActivity): ActivityFormValues {
  return {
    code: item?.code ?? "",
    slug: item?.slug ?? "",
    status: item?.status ?? "draft",
    kind: item?.kind ?? "community",
    kindLabel: item ? (item.kindLabel ?? "") : "Community hike",
    title: item?.title ?? "",
    date: item?.date ?? "",
    endDate: item?.endDate ?? "",
    season: item?.season ?? "",
    time: item?.time ?? "",
    place: item?.place ?? "",
    duration: item?.duration ?? "",
    meta: item?.meta ?? "",
    spec: item?.spec ?? "",
    grade: item ? (item.grade ?? "") : "easy",
    price: item?.price === undefined ? "" : String(item.price),
    placesLeft: item?.placesLeft === undefined ? "" : String(item.placesLeft),
  };
}

const resolver = zodResolver(activityRecordSchema) as unknown as Resolver<ActivityFormValues, unknown, ActivityRecordValues>;

export function useActivityForm(item: StoredActivity | undefined) {
  const mode = item ? "update" : "create";
  const result = useCatalogueForm<ActivityFormValues, ActivityRecordValues>({ type: "activity", mode, resolver, defaultValues: toActivityFormValues(item) });
  const { form } = result;

  // New items: suggest the code, address and overline from what's typed, until the owner edits those fields themselves.
  useEffect(() => {
    if (mode !== "create") return;
    const subscription = form.watch((values, { name }) => {
      if (!name || !["title", "kind", "date", "season"].includes(name)) return;
      const kind = values.kind ?? "community";
      if (!form.getFieldState("code").isDirty) form.setValue("code", suggestActivityCode(kind, values.title ?? "", values.date || undefined, values.season || undefined));
      if (!form.getFieldState("slug").isDirty) form.setValue("slug", suggestSlug(values.title ?? "", values.date || undefined));
      if (name === "kind" && !form.getFieldState("kindLabel").isDirty) form.setValue("kindLabel", activityKinds.find((option) => option.value === kind)?.label ?? "");
    });
    return () => subscription.unsubscribe();
  }, [form, mode]);

  return { ...result, mode };
}
