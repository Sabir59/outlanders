import type { Metadata } from "next";
import { Suspense } from "react";
import { Container } from "@/components/shared/container";
import { PageIntro } from "@/components/shared/page-intro";
import { SignInForm } from "@/features/auth/components/sign-in-form";
import { PageMain } from "@/components/shared/page-main";

export const metadata: Metadata = {
  title: "Sign in",
  robots: { index: false, follow: false },
};

async function SignInWithNext({ searchParams }: { searchParams: PageProps<"/sign-in">["searchParams"] }) {
  const { next } = await searchParams;
  return <SignInForm next={typeof next === "string" ? next : undefined} />;
}

/** Owner sign-in for the page editor (designed, not in Figma). Not linked from the public navigation. */
export default function SignInPage(props: PageProps<"/sign-in">) {
  return (
    <PageMain className="pbe-20 md:pbe-28 xl:pbe-34">
      <PageIntro overline="Club editor" title="Sign in to edit the site." aside="For the club organiser only. Changes you publish appear on the public pages straight away." />
      <Container>
        <div className="max-w-md">
          <Suspense fallback={<SignInForm />}>
            <SignInWithNext searchParams={props.searchParams} />
          </Suspense>
        </div>
      </Container>
    </PageMain>
  );
}
