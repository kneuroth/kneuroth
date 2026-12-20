/** Off-site places the site's own navigation points to. */

/** The science-communication research wall — an Excalidraw drawing from
    Kelly's Obsidian vault, published on its own (../science-communication-research). */
export const RESEARCH_URL =
  'https://kneuroth.github.io/science-communication-research/';

/** Where the contact form's messages go: FormSubmit's AJAX endpoint, which
    emails them on. It's addressed by FormSubmit's random alias for Kelly's
    address, so the address itself isn't in the page source. */
export const CONTACT_ENDPOINT =
  'https://formsubmit.co/ajax/48ae7f79feefcda3f98a72cb15c35502';

/** Attributes for a link that leaves the site. */
export const offsite = {
  target: '_blank',
  rel: 'noopener noreferrer',
} as const;
