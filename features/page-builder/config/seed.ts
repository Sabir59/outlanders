import { storeIntroCopy, helpIntroCopy } from "@/content/pages";
import { blockDefinitions, type BlockProps } from "@/features/page-builder/config/blocks";
import type { PageData, PageSlug } from "@/features/page-builder/schemas/page-data.schema";

type SeedBlock = keyof BlockProps | { type: keyof BlockProps; props: object };

/** A page made of ready-made sections (each type once), with its design defaults or the given copy and a stable seed id. */
function seed(blocks: SeedBlock[]): PageData {
  return {
    root: { props: {} },
    content: blocks.map((entry) => {
      const type = typeof entry === "string" ? entry : entry.type;
      const props = typeof entry === "string" ? blockDefinitions[type].defaultProps : entry.props;
      return { type, props: { id: `${type}-seed`, ...structuredClone(props) } };
    }) as PageData["content"],
  };
}

/**
 * First version of each editable page, so an unedited page matches what was built: Home in the Figma H01 order and
 * copy; Hikes, Store, Gallery and Help as their pages were composed before they became editable.
 */
export const seedPages: Record<PageSlug, PageData> = {
  home: seed(["Hero", "WhatsOn", "ClubPath", "WeeklyRhythm", "Moments", "Membership", "GoFurther", "Store", "HowToJoin"]),
  hikes: seed(["PageIntro", "Calendar"]),
  store: seed([{ type: "PageIntro", props: storeIntroCopy }, "StoreGrid", "ComingSoon"]),
  gallery: seed(["GalleryHero", "GalleryGrid"]),
  help: seed([{ type: "PageIntro", props: helpIntroCopy }, "HelpTopics"]),
};
