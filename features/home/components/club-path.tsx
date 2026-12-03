import Image from "next/image";
import { Container } from "@/components/shared/container";
import { SectionIntro } from "@/components/shared/section-intro";
import { ArrowLink } from "@/components/ui/arrow-link";
import { clubPathCopy, type ClubPathCopy } from "@/content/home";
import { cn } from "@/lib/utils";
import trailProfile from "@/design/illustrations/trail-profile.svg";

/** H01 The club: the five-stage path under the trail profile. Phones get a vertical list (designed, not in Figma). */
export function ClubPath({ as = "h2", copy = clubPathCopy }: { as?: "h1" | "h2"; copy?: ClubPathCopy }) {
  return (
    <section id="the-club" aria-labelledby="club-title" className="scroll-mt-4 py-20 md:py-28 xl:py-38">
      <Container className="flex flex-col gap-12 xl:gap-18">
        <SectionIntro as={as} id="club-title" overline={copy.overline} title={copy.title} aside={copy.aside} />
        <div>
          {copy.stages.length > 0 ? <Image src={trailProfile} alt="" unoptimized className="hidden h-auto w-full md:block" /> : null}
          {copy.stages.length > 0 ? (
          <ol className="grid border-t border-foreground md:grid-cols-3 md:gap-x-8 lg:grid-cols-5 lg:gap-x-6">
            {copy.stages.map((stage, index) => (
              <li key={index} className="flex flex-col gap-3 border-b border-border py-6 md:border-b-0 md:pt-5">
                <span className={cn("text-overline-sm", index === 0 ? "text-primary" : "text-muted-foreground")}>
                  {String(index + 1).padStart(2, "0")}
                </span>
                {stage.title ? <h3 className="text-title-sm">{stage.title}</h3> : null}
                {stage.copy ? <p className="text-body-sm text-muted-foreground">{stage.copy}</p> : null}
                {stage.meta ? <p className="text-label-sm">{stage.meta}</p> : null}
                {stage.linkLabel ? (
                  <ArrowLink href={stage.href} className="self-start py-2">
                    {stage.linkLabel}
                  </ArrowLink>
                ) : null}
              </li>
            ))}
          </ol>
          ) : null}
        </div>
      </Container>
    </section>
  );
}
