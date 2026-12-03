/**
 * Which filter tabs are worth showing. A tab is dropped when it would list nothing, or exactly what "All" already
 * lists (e.g. "Training" when every upcoming item is training). The active tab always stays, so a shared link to an
 * empty view still explains itself. When nothing but "All" is left, there's nothing to filter: return none at all.
 */
export function usefulTabs<T extends { value: string }>(tabs: readonly T[], countOf: (value: T["value"]) => number, allValue: T["value"], active: string): T[] {
  const total = countOf(allValue);
  const kept = tabs.filter((tab) => {
    if (tab.value === allValue || tab.value === active) return true;
    const count = countOf(tab.value);
    return count > 0 && count < total;
  });
  return kept.length > 1 ? kept : [];
}
