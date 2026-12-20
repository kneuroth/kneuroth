/** Off-site places the site's own navigation points to. */

/** The science-communication research wall — an Excalidraw drawing from
    Kelly's Obsidian vault, published on its own (../science-communication-research). */
export const RESEARCH_URL =
  'https://kneuroth.github.io/science-communication-research/';

/** Where the contact form's messages go: FormSubmit's AJAX endpoint, which
    emails them on (the first one asks Kelly to activate the address). Once
    activated, FormSubmit gives a random alias for the address — put that in
    place of the address here so it isn't in the page source. */
export const CONTACT_ENDPOINT =
  'https://formsubmit.co/ajax/kelly.neuroth@outlook.com';

/** Attributes for a link that leaves the site. */
export const offsite = {
  target: '_blank',
  rel: 'noopener noreferrer',
} as const;
