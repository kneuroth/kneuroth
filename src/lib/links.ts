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

/** Kelly's address: on the desk's laptop, and the contact form's fallback when
    FormSubmit fails. */
export const CONTACT_EMAIL = 'kelly.neuroth@outlook.com';

/** A mailto for CONTACT_EMAIL, with the subject and body filled in if given. */
export const mailto = (fields: { subject?: string; body?: string } = {}) => {
  const query = new URLSearchParams(
    Object.entries(fields).filter(([, v]) => v),
  ).toString();
  // URLSearchParams writes spaces as '+', which mail clients show literally.
  return `mailto:${CONTACT_EMAIL}${query ? `?${query.replaceAll('+', '%20')}` : ''}`;
};

/** Attributes for a link that leaves the site. */
export const offsite = {
  target: '_blank',
  rel: 'noopener noreferrer',
} as const;
