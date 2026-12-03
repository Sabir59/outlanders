import type { StaticImageData } from "next/image";
import baltoro from "@/assets/photos/group-crossing-the-baltoro-glacier.webp";
import basecampRakaposhi from "@/assets/photos/basecamp-rakaposhi.webp";
import eveningGroupTrail3 from "@/assets/photos/evening-group-trail-3.webp";
import eveningTrainingTrail5 from "@/assets/photos/evening-training-hike-trail-5.webp";
import firstLightTrail3 from "@/assets/photos/first-light-trail-3.webp";
import galleryHero from "@/assets/photos/gallery-hero.webp";
import homeHero from "@/assets/photos/home-hero.webp";
import lunchStopGalyat from "@/assets/photos/lunch-stop-murree-the-galyat.webp";
import clubTee from "@/assets/photos/outlanders-club-tee-image.webp";
import trailBottle from "@/assets/photos/outlanders-trail-bottle-image.webp";
import summitMiranjani from "@/assets/photos/summit-morning-miranjani.webp";
import sundayMargalla from "@/assets/photos/sunday-morning-hike-margalla-hills.webp";
import daypack from "@/assets/photos/trail-daypack-22l-image.webp";
import poles from "@/assets/photos/trekking-poles-image.webp";
import valleyGalyat from "@/assets/photos/valley-trail-murree-the-galyat.webp";

export type Photo = { src: StaticImageData; alt: string };

/**
 * Every photo from the design export, with alt text from its Figma layer name. The site uses the WebP copies in
 * assets/photos (each under 200 KB; made from design/photos, which stays the untouched export).
 */
export const photos = {
  homeHero: { src: homeHero, alt: "Hikers resting on a rocky outcrop in the Margalla Hills at dusk" },
  galleryHero: { src: galleryHero, alt: "Hikers on a ridge line at golden hour" },
  baltoro: { src: baltoro, alt: "A group crossing the Baltoro Glacier" },
  sundayMargalla: { src: sundayMargalla, alt: "Sunday morning hike, Margalla Hills" },
  lunchStopGalyat: { src: lunchStopGalyat, alt: "Lunch stop, Murree & the Galyat" },
  eveningTrainingTrail5: { src: eveningTrainingTrail5, alt: "Evening training hike, Trail 5" },
  summitMiranjani: { src: summitMiranjani, alt: "Summit morning, Miranjani" },
  basecampRakaposhi: { src: basecampRakaposhi, alt: "Basecamp, Rakaposhi" },
  firstLightTrail3: { src: firstLightTrail3, alt: "First light, Trail 3" },
  valleyGalyat: { src: valleyGalyat, alt: "Valley trail, Murree & the Galyat" },
  eveningGroupTrail3: { src: eveningGroupTrail3, alt: "Evening group, Trail 3" },
  clubTee: { src: clubTee, alt: "Outlanders Club Tee, flat lay" },
  trailBottle: { src: trailBottle, alt: "Outlanders Trail Bottle" },
  daypack: { src: daypack, alt: "Trail Daypack 22L" },
  poles: { src: poles, alt: "A pair of aluminium trekking poles" },
} satisfies Record<string, Photo>;
