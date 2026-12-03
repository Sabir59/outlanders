"use client";

import { useEffect, useId, useMemo } from "react";
import { Controller } from "react-hook-form";
import { CircleCheck, UserRound } from "lucide-react";
import { Button, ButtonArrow, buttonVariants } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Field, FieldDescription, FieldError, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { NativeSelect } from "@/components/ui/native-select";
import { BLOOD_GROUPS, PHOTO_RULES, type PhotoFile } from "@/features/membership/schemas/membership.schema";
import { useMembershipForm } from "@/features/membership/hooks/use-membership-form";
import { cn } from "@/lib/utils";

/** One "Form group" row: divider, intro on the left (300 px at desktop), fields on the right. */
function FormGroup({ title, copy, children }: { title: string; copy: string; children: React.ReactNode }) {
  const id = useId();
  return (
    <fieldset aria-labelledby={id} className="grid min-w-0 gap-6 border-t border-border py-8 lg:grid-cols-[18.75rem_minmax(0,1fr)] lg:gap-16">
      <div className="flex flex-col gap-2">
        <legend id={id} className="text-title-xs">
          {title}
        </legend>
        <p className="text-body-xs text-muted-foreground">{copy}</p>
      </div>
      <div className="flex min-w-0 flex-col gap-5">{children}</div>
    </fieldset>
  );
}

/** Round preview of the chosen photo, or the empty avatar. */
function PhotoPreview({ file }: { file: PhotoFile | null | undefined }) {
  const url = useMemo(() => (file instanceof Blob ? URL.createObjectURL(file) : null), [file]);
  useEffect(() => () => (url ? URL.revokeObjectURL(url) : undefined), [url]);

  return (
    <span className="flex size-14 shrink-0 items-center justify-center overflow-hidden rounded-full bg-muted text-muted-foreground">
      {url ? (
        // A local object URL: next/image can't optimise it.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={url} alt="" className="size-full object-cover" />
      ) : (
        <UserRound aria-hidden="true" className="size-6" />
      )}
    </span>
  );
}

/** H01 Membership › Application: About you, For your card, Confirm, then submit. */
export function MembershipForm() {
  const { form, serverError, reference, isPending, handleSubmit, startAnother } = useMembershipForm();

  if (reference) {
    return (
      <div role="status" className="flex flex-col items-start gap-5 rounded-sm border border-border bg-surface p-6 md:p-10 xl:p-14">
        <CircleCheck aria-hidden="true" className="size-8 text-forest" />
        <div className="flex flex-col gap-2">
          <h3 className="text-title-lg">Application received — thank you.</h3>
          <p className="max-w-xl text-body-md text-muted-foreground">
            We&rsquo;ll review it and have your card ready at your next session. Your reference is{" "}
            <strong className="font-semibold text-foreground">{reference}</strong>.
          </p>
        </div>
        <Button variant="outline" onClick={startAnother}>
          Apply for someone else
        </Button>
      </div>
    );
  }

  return (
    <form
      id="apply"
      onSubmit={handleSubmit}
      noValidate
      aria-labelledby="apply-title"
      className="flex scroll-mt-4 flex-col rounded-sm border border-border bg-surface p-5 md:p-10 xl:p-14"
    >
      <div className="flex flex-col gap-4 pbe-8 md:flex-row md:items-end md:justify-between md:gap-10">
        <div className="flex flex-col gap-2">
          <h3 id="apply-title" className="text-display-sm md:text-display-md">
            Apply for membership
          </h3>
          <p className="text-body-xs text-muted-foreground">All fields are required unless marked optional.</p>
        </div>
        <p className="max-w-sm text-body-xs text-muted-foreground">
          We only use these details to make your card. They&rsquo;re never shared or sold.
        </p>
      </div>

      <FormGroup title="About you" copy="So we can make your card and reach you about sessions.">
        <div className="grid gap-5 md:grid-cols-2">
          <Controller
            control={form.control}
            name="fullName"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="member-full-name">Full name</FieldLabel>
                <Input
                  {...field}
                  id="member-full-name"
                  autoComplete="name"
                  placeholder="As it should appear on your card"
                  aria-invalid={fieldState.invalid}
                />
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />
          <Controller
            control={form.control}
            name="dateOfBirth"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="member-dob">Date of birth</FieldLabel>
                <Input
                  {...field}
                  id="member-dob"
                  inputMode="numeric"
                  autoComplete="bday"
                  placeholder="DD / MM / YYYY"
                  aria-invalid={fieldState.invalid}
                />
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />
          <Controller
            control={form.control}
            name="mobile"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="member-mobile">Mobile number</FieldLabel>
                <Input
                  {...field}
                  id="member-mobile"
                  type="tel"
                  inputMode="tel"
                  autoComplete="tel"
                  placeholder="+92 3__ _______"
                  aria-invalid={fieldState.invalid}
                  aria-describedby="member-mobile-help"
                />
                <FieldDescription id="member-mobile-help">We&rsquo;ll send session updates here.</FieldDescription>
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />
          <Controller
            control={form.control}
            name="email"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="member-email">Email address</FieldLabel>
                <Input
                  {...field}
                  id="member-email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@example.com"
                  aria-invalid={fieldState.invalid}
                  aria-describedby="member-email-help"
                />
                <FieldDescription id="member-email-help">For your membership confirmation.</FieldDescription>
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />
        </div>
      </FormGroup>

      <FormGroup title="For your card" copy="Your photo identifies you at check-in. Blood group goes on the front of the card.">
        <Controller
          control={form.control}
          name="photo"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid}>
              <FieldLabel htmlFor="member-photo">Photo for your card</FieldLabel>
              <div
                className={cn(
                  "flex flex-wrap items-center gap-4 rounded-sm border border-input bg-card p-4 md:flex-nowrap md:px-5 md:py-5",
                  fieldState.invalid && "border-2 border-destructive",
                )}
              >
                <PhotoPreview file={field.value} />
                <div className="flex min-w-0 flex-1 basis-48 flex-col gap-0.5">
                  <span className="truncate text-ui-md">
                    {field.value && "name" in field.value && field.value.name ? field.value.name : "Upload a clear photo of your face"}
                  </span>
                  <span id="member-photo-help" className="text-body-xs text-muted-foreground">
                    JPG, PNG or WebP. Plain background works best.
                  </span>
                </div>
                <input
                  ref={field.ref}
                  id="member-photo"
                  name={field.name}
                  type="file"
                  accept={PHOTO_RULES.types.join(",")}
                  aria-invalid={fieldState.invalid}
                  aria-describedby="member-photo-help"
                  className="peer sr-only"
                  onBlur={field.onBlur}
                  onChange={(event) => field.onChange(event.target.files?.[0] ?? null)}
                />
                <label
                  htmlFor="member-photo"
                  className={cn(
                    buttonVariants({ variant: "outline" }),
                    "w-full cursor-pointer md:w-auto peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-ring",
                  )}
                >
                  {field.value ? "Change photo" : "Choose photo"}
                </label>
              </div>
              <FieldError errors={[fieldState.error]} />
            </Field>
          )}
        />
        <div className="grid gap-5 md:grid-cols-2">
          <Controller
            control={form.control}
            name="bloodGroup"
            render={({ field, fieldState }) => (
              <Field data-invalid={fieldState.invalid}>
                <FieldLabel htmlFor="member-blood-group">Blood group</FieldLabel>
                <NativeSelect {...field} id="member-blood-group" aria-invalid={fieldState.invalid}>
                  <option value="" disabled>
                    Select
                  </option>
                  {BLOOD_GROUPS.map((group) => (
                    <option key={group} value={group}>
                      {group}
                    </option>
                  ))}
                </NativeSelect>
                <FieldError errors={[fieldState.error]} />
              </Field>
            )}
          />
        </div>
      </FormGroup>

      <FormGroup title="Confirm" copy="Membership is for weekly hikers who know the club.">
        <Controller
          control={form.control}
          name="joinedTwoHikes"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid} className="gap-2">
              <div className="flex items-start gap-3.5">
                <Checkbox
                  ref={field.ref}
                  id="member-two-hikes"
                  name={field.name}
                  checked={field.value}
                  onCheckedChange={(checked) => field.onChange(checked === true)}
                  onBlur={field.onBlur}
                  aria-invalid={fieldState.invalid}
                />
                <FieldLabel htmlFor="member-two-hikes" className="cursor-pointer text-ui-md">
                  I&rsquo;ve joined at least two weekly training hikes.
                </FieldLabel>
              </div>
              <FieldError errors={[fieldState.error]} className="ps-9" />
            </Field>
          )}
        />
        <Controller
          control={form.control}
          name="agreesToRules"
          render={({ field, fieldState }) => (
            <Field data-invalid={fieldState.invalid} className="gap-2">
              <div className="flex items-start gap-3.5">
                <Checkbox
                  ref={field.ref}
                  id="member-rules"
                  name={field.name}
                  checked={field.value}
                  onCheckedChange={(checked) => field.onChange(checked === true)}
                  onBlur={field.onBlur}
                  aria-invalid={fieldState.invalid}
                />
                <FieldLabel htmlFor="member-rules" className="cursor-pointer text-ui-md">
                  I&rsquo;ve read and agree to the{" "}
                  <a href="#club-rules" className="underline underline-offset-2 hover:text-primary">
                    club rules
                  </a>{" "}
                  and the trail safety waiver.
                </FieldLabel>
              </div>
              <FieldError errors={[fieldState.error]} className="ps-9" />
            </Field>
          )}
        />
      </FormGroup>

      {/* Honeypot: hidden from people and assistive tech; bots that fill it are dropped server-side. */}
      <div aria-hidden="true" className="sr-only">
        <label htmlFor="member-website">Website</label>
        <input id="member-website" tabIndex={-1} autoComplete="off" {...form.register("website")} />
      </div>

      <div className="flex flex-col gap-5 border-t border-border pbs-8 md:flex-row md:items-center md:justify-between">
        <div className="flex flex-col gap-2">
          <p className="text-body-sm text-muted-foreground">
            We&rsquo;ll review your application and have your card ready at your next session.
          </p>
          {serverError ? <FieldError>{serverError}</FieldError> : null}
        </div>
        <Button type="submit" disabled={isPending} className="w-full md:w-auto">
          {isPending ? "Sending…" : "Submit application"}
          {isPending ? null : <ButtonArrow />}
        </Button>
      </div>
    </form>
  );
}
