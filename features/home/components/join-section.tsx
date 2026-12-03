import { Container } from "@/components/shared/container";
import { joinCopy, type JoinCopy } from "@/content/home";

/** H01 How to join: forest band, heading beside the weekly-schedule signup (passed in), three steps. Copy is editable. */
export function JoinSection({ signup, copy = joinCopy }: { signup: React.ReactNode; copy?: JoinCopy }) {
  return (
    <section id="how-to-join" aria-labelledby="join-title" className="scroll-mt-4 bg-forest py-20 text-forest-foreground md:py-28 xl:py-34">
      <Container className="flex flex-col gap-14 xl:gap-16">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,19rem)] lg:items-end lg:gap-16 xl:grid-cols-[minmax(0,1fr)_minmax(0,19rem)]">
          <div className="flex flex-col gap-4">
            {copy.overline ? <p className="text-overline text-on-dark-muted">{copy.overline}</p> : null}
            {copy.title ? (
              <h2 id="join-title" className="text-display-sm md:text-display-md xl:text-display-lg">
                {copy.title}
              </h2>
            ) : null}
          </div>
          {signup}
        </div>
        {copy.steps.length > 0 ? (
          <ol className="grid border-t border-on-dark-border md:grid-cols-3 md:gap-8">
            {copy.steps.map((step, index) => (
              <li key={index} className="flex flex-col gap-2 border-b border-on-dark-border py-6 md:border-b-0">
                <span className="text-overline-sm text-highlight">{String(index + 1).padStart(2, "0")}</span>
                {step.title ? <h3 className="text-title-sm">{step.title}</h3> : null}
                {step.copy ? <p className="text-body-sm text-on-dark-muted">{step.copy}</p> : null}
              </li>
            ))}
          </ol>
        ) : null}
      </Container>
    </section>
  );
}
