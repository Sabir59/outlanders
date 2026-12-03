import { GoFurther, type GoFurtherProps } from "@/features/home/components/go-further";
import { loadCatalogue } from "@/lib/server/catalogue";

/** Go further with the live treks and expeditions from the catalogue. The editor renders GoFurther with its own data. */
export async function GoFurtherLive(props: Omit<GoFurtherProps, "activities">) {
  const { activities } = await loadCatalogue();
  return <GoFurther {...props} activities={activities} />;
}
