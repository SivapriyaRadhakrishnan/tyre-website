/**
 * Site-wide editable content.
 *
 * Everything marked PLACEHOLDER must be replaced with real client details
 * before launch. Contact actions (mailto / tel) use these values directly,
 * so they become fully functional as soon as real details are entered.
 */
export const site = {
  brand: 'NEXTRIDE', // PLACEHOLDER brand name taken from the design reference
  tagline: 'Premium tyres for superior control, maximum performance and ultimate comfort.',

  contact: {
    email: 'enquiries@example.com', // PLACEHOLDER
    phone: '+00 000 000 0000', // PLACEHOLDER (display format)
    phoneHref: '+000000000000', // PLACEHOLDER (dialable format)
    address: ['Company address line 1', 'City, Region 00000', 'Country'], // PLACEHOLDER
    hours: 'Mon – Sat, 9:00 – 18:00', // PLACEHOLDER
  },

  // PLACEHOLDER — set real profile URLs. Entries with an empty href are not rendered.
  social: [
    { label: 'Instagram', href: '' },
    { label: 'LinkedIn', href: '' },
    { label: 'YouTube', href: '' },
    { label: 'Facebook', href: '' },
  ],
}

/** Builds the enquiry mailto link used by every "Enquire Now" action. */
export function enquiryHref(subject = 'Tyre enquiry') {
  return `mailto:${site.contact.email}?subject=${encodeURIComponent(subject)}`
}

/** Primary navigation. Homepage anchors for now; future pages are registered in routes.jsx. */
export const navLinks = [
  { label: 'Technology', href: '/#technology' },
  { label: 'About', href: '/#about' },
  { label: 'Contact', href: '/#enquiry' },
]
