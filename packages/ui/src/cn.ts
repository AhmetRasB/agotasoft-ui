/** Joins conditional class names (false, null and undefined are skipped). */
export function cn(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(' ');
}
