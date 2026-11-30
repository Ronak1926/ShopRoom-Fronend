export interface Dated {
  sentAt: string;
}

export interface DayGroup<T> {
  label: "Today" | "Yesterday" | "This week" | "Earlier";
  items: T[];
}

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
const DAY_MS = 86_400_000;

/**
 * Groups updates (newest first) by the calendar day on the viewer's device: today, yesterday, the rest of
 * the last week, and everything older. Empty groups are left out and the order within a group is kept.
 */
export function groupByDay<T extends Dated>(items: T[], now: Date = new Date()): DayGroup<T>[] {
  const today = startOfDay(now);
  const groups: DayGroup<T>[] = [
    { label: "Today", items: [] },
    { label: "Yesterday", items: [] },
    { label: "This week", items: [] },
    { label: "Earlier", items: [] },
  ];
  for (const item of items) {
    const age = Math.round((today - startOfDay(new Date(item.sentAt))) / DAY_MS);
    const index = age <= 0 ? 0 : age === 1 ? 1 : age < 7 ? 2 : 3;
    groups[index].items.push(item);
  }
  return groups.filter((group) => group.items.length > 0);
}
