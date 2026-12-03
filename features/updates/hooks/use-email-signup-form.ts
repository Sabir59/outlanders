"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useSignUpForUpdates } from "@/hooks/api/updates/use-sign-up-for-updates";
import {
  emailSignupSchema,
  type EmailSignup,
  type EmailSignupValues,
} from "@/features/updates/schemas/email-signup.schema";
import { ApiError } from "@/lib/api-error";

export type SignupResult = "subscribed" | "already-subscribed";

export function useEmailSignupForm(list: EmailSignupValues["list"]) {
  const signUp = useSignUpForUpdates();
  const [serverError, setServerError] = useState<string | null>(null);
  const [result, setResult] = useState<SignupResult | null>(null);

  const form = useForm<EmailSignupValues, unknown, EmailSignup>({
    resolver: zodResolver(emailSignupSchema),
    defaultValues: { email: "", list, website: "" },
    mode: "onTouched",
  });

  const handleSubmit = form.handleSubmit(async (values) => {
    setServerError(null);
    try {
      const response = await signUp.mutateAsync(values);
      setResult(response.alreadySubscribed ? "already-subscribed" : "subscribed");
    } catch (error) {
      if (error instanceof ApiError && error.fieldErrors?.email) form.setError("email", { message: error.fieldErrors.email });
      else setServerError(error instanceof Error ? error.message : "We couldn't sign you up. Please try again.");
    }
  });

  return { form, serverError, result, isPending: signUp.isPending, handleSubmit };
}
