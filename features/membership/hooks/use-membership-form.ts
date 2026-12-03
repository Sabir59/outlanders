"use client";

import { useState } from "react";
import { useForm, type Resolver } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useApplyForMembership } from "@/hooks/api/membership/use-apply-for-membership";
import {
  membershipSchema,
  type MembershipApplication,
  type MembershipFormValues,
} from "@/features/membership/schemas/membership.schema";
import { ApiError } from "@/lib/api-error";
import { clubDate } from "@/lib/today";

const DEFAULT_VALUES: MembershipFormValues = {
  fullName: "",
  dateOfBirth: "",
  mobile: "",
  email: "",
  bloodGroup: "" as MembershipFormValues["bloodGroup"],
  photo: null,
  joinedTwoHikes: false,
  agreesToRules: false,
  website: "",
};

/** The age rule needs today's date in Islamabad, so the schema is built when validation runs (never during render). */
const resolver: Resolver<MembershipFormValues, unknown, MembershipApplication> = (values, context, options) =>
  zodResolver(membershipSchema(clubDate(new Date())))(values, context, options);

export function useMembershipForm() {
  const apply = useApplyForMembership();
  const [serverError, setServerError] = useState<string | null>(null);
  const [reference, setReference] = useState<string | null>(null);

  const form = useForm<MembershipFormValues, unknown, MembershipApplication>({
    resolver,
    defaultValues: DEFAULT_VALUES,
    mode: "onTouched",
  });

  const handleSubmit = form.handleSubmit(async () => {
    setServerError(null);
    try {
      // Send what the person typed; the route handler parses it with the same schema.
      const result = await apply.mutateAsync(form.getValues());
      setReference(result.reference);
      form.reset(DEFAULT_VALUES);
    } catch (error) {
      if (error instanceof ApiError && error.fieldErrors) {
        for (const [name, message] of Object.entries(error.fieldErrors)) {
          if (name in DEFAULT_VALUES) form.setError(name as keyof MembershipFormValues, { message });
        }
      }
      setServerError(error instanceof Error ? error.message : "We couldn't send your application. Please try again.");
    }
  });

  return { form, serverError, reference, isPending: apply.isPending, handleSubmit, startAnother: () => setReference(null) };
}
