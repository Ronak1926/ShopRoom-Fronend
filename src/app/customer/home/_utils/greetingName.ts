/**
 * The name to say "Hi ..." to. Customers are greeted by their first name; an account whose
 * name is just an email address (the sign-up form accepts that) is greeted by the readable
 * start of it instead of the whole address. Returns "" when there is nothing to say.
 */
export function greetingName(fullName: string): string {
  const trimmed = fullName.trim();
  if (!trimmed) return "";

  if (!trimmed.includes("@")) return trimmed.split(/\s+/)[0];

  const word = trimmed.split("@")[0].split(/[._+\-\d]+/).find(Boolean) ?? "";
  return word.charAt(0).toUpperCase() + word.slice(1).toLowerCase();
}
