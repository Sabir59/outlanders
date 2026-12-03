import { Container } from "@/components/shared/container";
import { SectionIntro } from "@/components/shared/section-intro";

/** The h1 band that opens a designed (not in Figma) page: the section intro at page scale, on the canvas. */
export function PageIntro({ overline, title, aside }: { overline?: React.ReactNode; title: React.ReactNode; aside?: React.ReactNode }) {
  return (
    <Container className="pbs-14 pbe-10 md:pbs-20 md:pbe-12 xl:pbs-24">
      <SectionIntro as="h1" id="page-title" overline={overline} title={title} aside={aside} />
    </Container>
  );
}
