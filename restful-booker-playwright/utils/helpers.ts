/** Small reusable helpers shared by tests and page objects. */

export function randomInt(min: number, max: number): number {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

/** Short unique string, used to build unique room names. */
export function uniqueSuffix(): string {
  return `${Date.now().toString().slice(-6)}${randomInt(10, 99)}`;
}

/** Formats a Date as YYYY-MM-DD (the format used in the reservation URL). */
export function toIsoDate(date: Date): string {
  return date.toISOString().slice(0, 10);
}

/**
 * Returns a random future stay (check-in / check-out) far enough ahead that it
 * is very unlikely to clash with an existing booking on the demo site.
 */
export function futureStay(nights = 2): { checkin: string; checkout: string } {
  const start = new Date();
  start.setDate(start.getDate() + randomInt(60, 700));
  const end = new Date(start);
  end.setDate(end.getDate() + nights);
  return { checkin: toIsoDate(start), checkout: toIsoDate(end) };
}

/** Text with an exact length - used for Boundary Value Analysis tests. */
export function textOfLength(length: number): string {
  const base = 'Lorem ipsum dolor sit amet ';
  const text = base.repeat(Math.ceil(length / base.length)).slice(0, length);
  return text.endsWith(' ') ? `${text.slice(0, -1)}x` : text;
}
