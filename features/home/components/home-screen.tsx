import { Container } from "@/components/shared/container";

/** PLACEHOLDER home screen until the design export arrives; it gets rebuilt from design/spec. */
export function HomeScreen() {
  return (
    <main className="flex flex-1 flex-col justify-center py-16">
      <Container className="flex flex-col gap-4">
        <h1 className="text-3xl font-semibold">Trekking &amp; Hiking</h1>
        <p className="text-muted-foreground">
          The site is being built. Pages appear here once the Figma design has been exported.
        </p>
      </Container>
    </main>
  );
}
