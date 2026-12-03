"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useSignIn } from "@/hooks/api/auth/use-sign-in";
import { safeNextPath, signInSchema, type SignIn, type SignInValues } from "@/features/auth/schemas/sign-in.schema";
import { ApiError } from "@/lib/api-error";

export function useSignInForm(next: string | undefined) {
  const router = useRouter();
  const signIn = useSignIn();
  const [serverError, setServerError] = useState<string | null>(null);

  const form = useForm<SignInValues, unknown, SignIn>({
    resolver: zodResolver(signInSchema),
    defaultValues: { email: "", password: "", website: "" },
    mode: "onTouched",
  });

  const handleSubmit = form.handleSubmit(async (values) => {
    setServerError(null);
    try {
      await signIn.mutateAsync(values);
      router.replace(safeNextPath(next));
      router.refresh();
    } catch (error) {
      if (error instanceof ApiError && error.fieldErrors) {
        for (const [name, message] of Object.entries(error.fieldErrors)) {
          if (name === "email" || name === "password") form.setError(name, { message });
        }
      }
      form.resetField("password");
      setServerError(error instanceof Error ? error.message : "We couldn't sign you in. Please try again.");
    }
  });

  return { form, serverError, isPending: signIn.isPending || signIn.isSuccess, handleSubmit };
}
