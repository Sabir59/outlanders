import { Container } from "@/components/shared/container";
import { SectionIntro } from "@/components/shared/section-intro";
import { membershipCopy, type MembershipCopy } from "@/content/home";
import { MemberCard } from "@/features/membership/components/member-card";
import { cn } from "@/lib/utils";

/** H01 Membership: intro, member card + perks, rules beside how it works, then the application form (passed in). */
export function MembershipSection({ form, as = "h2", copy = membershipCopy }: { form: React.ReactNode; as?: "h1" | "h2"; copy?: MembershipCopy }) {
  const hasRules = copy.rules.length > 0;
  const hasSteps = copy.steps.length > 0;
  return (
    <section id="membership" aria-labelledby="membership-title" className="scroll-mt-4 py-20 md:py-28 xl:py-34">
      <Container className="flex flex-col gap-14 xl:gap-18">
        <SectionIntro
          as={as}
          id="membership-title"
          overline={copy.overline}
          // The title's line break shows from tablet up, as drawn.
          title={copy.title ? <span className="md:whitespace-pre-line">{copy.title}</span> : null}
          aside={copy.aside}
        />

        <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
          <MemberCard />
          {copy.perksTitle || copy.perks.length > 0 ? (
          <div className="flex flex-col gap-4">
            {copy.perksTitle ? <h3 className="text-overline-sm text-muted-foreground">{copy.perksTitle}</h3> : null}
            <ol className="border-t border-border">
              {copy.perks.map((perk, index) => (
                <li key={index} className="flex gap-5 border-b border-border py-5">
                  <span className="text-overline-sm text-primary">{String(index + 1).padStart(2, "0")}</span>
                  <span className="flex flex-col gap-1">
                    {perk.title ? <span className="text-label-lg">{perk.title}</span> : null}
                    {perk.copy ? <span className="text-body-sm text-muted-foreground">{perk.copy}</span> : null}
                  </span>
                </li>
              ))}
            </ol>
          </div>
          ) : null}
        </div>

        {hasRules || hasSteps ? (
        <div className={cn("grid gap-4", hasRules && hasSteps && "lg:grid-cols-2")}>
          {hasRules ? (
          <div id="club-rules" className="flex scroll-mt-4 flex-col gap-5 bg-muted p-6 md:p-7">
            {copy.rulesTitle ? <h3 className="text-title-sm">{copy.rulesTitle}</h3> : null}
            <ul className="border-t border-border">
              {copy.rules.map((rule, index) => (
                <li key={index} className="flex gap-4 border-b border-border py-3 text-ui-sm last:border-b-0">
                  <span aria-hidden="true" className="text-primary">
                    —
                  </span>
                  {rule.text}
                </li>
              ))}
            </ul>
          </div>
          ) : null}
          {hasSteps ? (
          <div className="flex flex-col gap-5 bg-forest p-6 text-forest-foreground md:p-7">
            {copy.stepsTitle ? <h3 className="text-title-sm">{copy.stepsTitle}</h3> : null}
            <ol className="flex flex-col gap-5">
              {copy.steps.map((step, index) => (
                <li key={index} className="flex gap-5">
                  <span className="text-overline-sm text-highlight">{String(index + 1).padStart(2, "0")}</span>
                  <span className="flex flex-col gap-1">
                    {step.title ? <span className="text-label-md">{step.title}</span> : null}
                    {step.copy ? <span className="text-body-sm text-on-dark-muted">{step.copy}</span> : null}
                  </span>
                </li>
              ))}
            </ol>
          </div>
          ) : null}
        </div>
        ) : null}

        {form}
      </Container>
    </section>
  );
}
