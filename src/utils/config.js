export const DEFAULT_WHATSAPP_CONTACTS = [
  {
    id: 'primary',
    label: 'Enquiry Desk 1',
    display: '+91 81809 22746',
    number: '918180922746',
  },
  {
    id: 'secondary',
    label: 'Enquiry Desk 2',
    display: '+91 75069 99419',
    number: '917506999419',
  },
];

export const DEFAULT_WHATSAPP_MESSAGE =
  'Hello Nirgangaa Food Zone, I am interested in placing a bulk food packet order. Please share the details.';

function formatIndianPhone(digits) {
  const clean = String(digits || '').replace(/\D/g, '');
  if (clean.length === 12 && clean.startsWith('91')) {
    return `+91 ${clean.slice(2, 7)} ${clean.slice(7)}`;
  }
  return `+${clean}`;
}

export function normalizeWhatsAppContacts(rawNumbers) {
  if (!Array.isArray(rawNumbers) || rawNumbers.length === 0) {
    return DEFAULT_WHATSAPP_CONTACTS;
  }
  const cleaned = rawNumbers
    .map((n) => String(n || '').replace(/\D/g, ''))
    .filter(Boolean);
  if (cleaned.length === 0) return DEFAULT_WHATSAPP_CONTACTS;

  return cleaned.map((num, idx) => {
    const preset = DEFAULT_WHATSAPP_CONTACTS.find((c) => c.number === num);
    if (preset) return preset;
    return {
      id: `wa-${idx + 1}`,
      label: `Enquiry Desk ${idx + 1}`,
      display: formatIndianPhone(num),
      number: num,
    };
  });
}

const envEmail = import.meta.env.VITE_BUSINESS_EMAIL || '';
const envLocation = import.meta.env.VITE_BUSINESS_LOCATION || '';

export const DEFAULT_CONFIG = {
  whatsappContacts: DEFAULT_WHATSAPP_CONTACTS,
  businessEmail: envEmail,
  businessLocation: envLocation,
};

export function buildWhatsAppUrl(rawNumber, customMessage) {
  const digits = String(rawNumber || '').replace(/\D/g, '');
  if (!digits) return null;
  const text = customMessage || DEFAULT_WHATSAPP_MESSAGE;
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}
