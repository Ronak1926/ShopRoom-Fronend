/**
 * Real shops that have agreed to be quoted on the landing page. While this list is empty the whole
 * section is left out of the page, so nothing here is ever invented.
 *
 * To add one: get the shopkeeper's OK to publish their words and shop name, paste their quote as
 * they gave it (do not polish it into something they did not say), and add an entry below. To show
 * a real room, save a screenshot under public/social-proof/ and fill in `screenshot` (blur out
 * customers' names and messages first).
 */
export interface Testimonial {
  /** Any unique string. */
  id: string;
  quote: string;
  /** The shopkeeper who said it. */
  name: string;
  /** For example "Owner". */
  role?: string;
  shop: string;
  city: string;
  /** A real screenshot of the shop's room, with the real pixel size of the file. */
  screenshot?: { src: string; alt: string; width: number; height: number };
}

export const TESTIMONIALS: Testimonial[] = [];
