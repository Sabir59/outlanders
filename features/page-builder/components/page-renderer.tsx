import { Render, type Config, type Metadata } from "@puckeditor/core";
import type { PageBlockProps } from "@/features/page-builder/config/blocks";
import type { PageData } from "@/features/page-builder/schemas/page-data.schema";

/** Renders saved page data on the server with the site's block config (Puck's RSC entry: no editor code shipped). */
export function PageRenderer({ config, data, metadata }: { config: Config<PageBlockProps>; data: PageData; metadata?: Metadata }) {
  return <Render config={config} data={data} metadata={metadata} />;
}
