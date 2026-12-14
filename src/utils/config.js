const envWhatsApp = (import.meta.env.VITE_WHATSAPP_NUMBER || '').replace(/\D/g, '');
const envEmail = import.meta.env.VITE_BUSINESS_EMAIL || '';
const envLocation = import.meta.env.VITE_BUSINESS_LOCATION || '';

export const DEFAULT_CONFIG = {
  whatsappNumber: envWhatsApp,
  businessEmail: envEmail,
  businessLocation: envLocation,
};

export function buildWhatsAppUrl(rawNumber, customMessage) {
  const digits = String(rawNumber || '').replace(/\D/g, '');
  if (!digits) return null;
  const text =
    customMessage ||
    'Hello Nirgangaa Food Zone, I am interested in placing a bulk food packet order. Please share the details.';
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}
