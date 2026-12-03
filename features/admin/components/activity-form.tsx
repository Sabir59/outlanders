"use client";

import { FormSection, SelectField, TextField } from "@/features/admin/components/form-fields";
import { DeleteCatalogueItem } from "@/features/admin/components/delete-catalogue-item";
import { SaveBar } from "@/features/admin/components/save-bar";
import { useActivityForm } from "@/features/admin/hooks/use-activity-form";
import { activityKinds, CATALOGUE_STATUSES, gradeLevels, statusLabels, type StoredActivity } from "@/lib/catalogue";

const gradeOptions = [...gradeLevels, { value: "" as const, label: "Don’t show a grade" }];
const statusOptions = CATALOGUE_STATUSES.map((value) => ({ value, label: statusLabels[value] }));

/** Create or edit one hike, training session, day trip, trek or expedition. Grouped as the calendar row reads: what, when, where, price. */
export function ActivityForm({ item, justSaved = false }: { item?: StoredActivity; justSaved?: boolean }) {
  const { form, mode, serverError, isSaving, handleSubmit } = useActivityForm(item);
  const { control } = form;
  const locked = mode === "update";

  return (
    <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-10">
      <FormSection title="What" description="The title and overline appear on every calendar row and the hike’s own page.">
        <SelectField control={control} name="kind" label="Type" options={activityKinds} />
        <TextField control={control} name="kindLabel" label="Overline" hint="The small rust line above the title, e.g. Trek · 4 days. Optional." />
        <TextField control={control} name="title" label="Title" className="sm:col-span-2" />
        <SelectField control={control} name="grade" label="Grade" options={gradeOptions} />
      </FormSection>

      <FormSection title="When" description="Give a date, or a season when dates aren’t fixed yet. Past dates drop off the calendar by themselves.">
        <TextField control={control} name="date" label="First day" type="date" />
        <TextField control={control} name="endDate" label="Last day" type="date" hint="Only for trips longer than a day." />
        <TextField control={control} name="time" label="Start time" placeholder="e.g. 6:00 am" />
        <TextField control={control} name="duration" label="How long" placeholder="e.g. Full day" />
        <TextField control={control} name="season" label="Season (no dates yet)" placeholder="e.g. April 2027" />
      </FormSection>

      <FormSection title="Where & details" description="All optional: anything left empty just isn’t shown.">
        <TextField control={control} name="place" label="Place" placeholder="e.g. Nathia Gali" />
        <TextField control={control} name="meta" label="Details line" hint="Shown under the title, e.g. Nathia Gali · Departs Islamabad 6:00 am · Full day." className="sm:col-span-2" />
        <TextField control={control} name="spec" label="Spec line (treks & expeditions)" placeholder="e.g. 4 days · up to 3,500m · Challenging" className="sm:col-span-2" />
      </FormSection>

      <FormSection title="Price & places" description="Leave either empty and the site simply doesn’t show it.">
        <TextField control={control} name="price" label="Price per person (Rs)" inputMode="numeric" />
        <TextField control={control} name="placesLeft" label="Places left" inputMode="numeric" hint="Update this as people confirm on WhatsApp." />
      </FormSection>

      <FormSection title="Publishing" description="Only Live items appear on the site. Archive to hide an item but keep it; delete removes it for good.">
        <SelectField control={control} name="status" label="Status" options={statusOptions} />
        <TextField
          control={control}
          name="code"
          label="Code"
          mono
          disabled={locked}
          hint={locked ? "Fixed: page blocks point at this code." : "Suggested from the title and date. It can’t change after saving."}
        />
        <TextField
          control={control}
          name="slug"
          label="Page address"
          disabled={locked}
          hint={locked ? `outlanders…/hikes/${item?.slug}` : "Lowercase, with dashes. It can’t change after saving."}
          className="sm:col-span-2"
        />
      </FormSection>

      <SaveBar
        isSaving={isSaving}
        serverError={serverError}
        justSaved={justSaved}
        backHref="/admin"
        extra={item ? <DeleteCatalogueItem code={item.code} name={item.title} what="hike or trip" backHref="/admin" /> : null}
      />
    </form>
  );
}
