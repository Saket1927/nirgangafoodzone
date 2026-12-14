import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PACKET_CATEGORIES } from '../data/catalog.js';
import { ArrowRightIcon, MailIcon, MapPinIcon, WhatsAppIcon } from '../components/Icons.jsx';
import NgLoader from '../components/NgLoader.jsx';
import { buildWhatsAppUrl, DEFAULT_WHATSAPP_MESSAGE } from '../utils/config.js';

export default function ContactPage({ config }) {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    company: '',
    phone: '',
    email: '',
    category: 'Lunch Packets',
    quantity: '',
    deliveryDate: '',
    deliveryLocation: '',
    notes: '',
    website: '', // Honeypot
  });

  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const contacts = config.whatsappContacts || [];

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');

    const errs = {};
    if (form.name.trim().length < 2) errs.name = 'Please enter your name.';
    if (form.company.trim().length < 2) errs.company = 'Please enter company or organisation.';
    const digits = form.phone.replace(/\D/g, '');
    if (digits.length < 10 || digits.length > 15) errs.phone = 'Please enter a valid mobile number.';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      errs.email = 'Please enter a valid email address.';
    }
    if (form.notes.trim().length < 5 && !form.quantity) {
      errs.notes = 'Please share your food packet requirement or quantity.';
    }

    setFieldErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setIsSubmitting(true);
    try {
      const resp = await fetch('/api/enquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          enquiryType: 'contact',
          ...form,
          categories: form.category ? [form.category] : [],
        }),
      });
      const result = await resp.json().catch(() => ({}));

      if (!resp.ok || !result.ok) {
        if (result.fieldErrors) setFieldErrors(result.fieldErrors);
        setSubmitError(
          result.error ||
            'Unable to send your enquiry right now. Your details are preserved—please retry.'
        );
        return;
      }

      navigate('/quote-success', {
        state: {
          confirmed: true,
          enquiryId: result.enquiryId,
          submittedAt: result.submittedAt,
          categories: [form.category],
          quantity: form.quantity,
          company: form.company,
        },
      });
    } catch {
      setSubmitError(
        'Network error while sending your enquiry. Your details are preserved—please retry.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <section className="page-hero">
        <div className="container">
          <span className="section-eyebrow">Contact Us</span>
          <h1 className="page-title">Let&apos;s Discuss Your Food Packet Requirement.</h1>
          <p className="page-subtitle">
            Send us your enquiry directly and our team will connect with you regarding menus, volumes, and scheduling.
          </p>
        </div>
      </section>

      <section className="section section-white">
        <div className="container contact-grid">
          <aside className="contact-info-panel reveal">
            <h2>Direct Channels</h2>
            <p>
              Reach out for recurring corporate meal supply, industrial shift food packets, institutional orders, or one-time event packs.
            </p>

            <div className="contact-channel-cards">
              <div className="contact-channel-card">
                <span className="contact-channel-card__icon">
                  <WhatsAppIcon size={20} />
                </span>
                <div>
                  <h3>WhatsApp Enquiry</h3>
                  <p>Choose either number to message us with your bulk order enquiry:</p>
                  <div className="contact-wa-buttons">
                    {contacts.map((c) => (
                      <a
                        key={c.id}
                        href={buildWhatsAppUrl(c.number, DEFAULT_WHATSAPP_MESSAGE)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-sm btn-gold"
                      >
                        <WhatsAppIcon size={15} />
                        {c.display}
                      </a>
                    ))}
                  </div>
                </div>
              </div>

              <div className="contact-channel-card">
                <span className="contact-channel-card__icon">
                  <MailIcon size={20} />
                </span>
                <div>
                  <h3>Email Contact</h3>
                  <p>
                    All contact &amp; quotation enquiries sent here are routed directly to our lead team.
                  </p>
                  {config.businessEmail && (
                    <a href={`mailto:${config.businessEmail}`} className="card-text-link">
                      {config.businessEmail}
                    </a>
                  )}
                </div>
              </div>

              <div className="contact-channel-card">
                <span className="contact-channel-card__icon">
                  <MapPinIcon size={20} />
                </span>
                <div>
                  <h3>Business Location</h3>
                  <p>
                    {config.businessLocation ||
                      'Service area and kitchen address shared upon enquiry confirmation.'}
                  </p>
                </div>
              </div>
            </div>
          </aside>

          <form className="quote-card reveal" onSubmit={handleSubmit} noValidate>
            {isSubmitting && (
              <div className="form-loader-overlay">
                <NgLoader
                  size="lg"
                  variant="cream"
                  label="Sending your enquiry…"
                />
              </div>
            )}

            <div className="visually-hidden" aria-hidden="true">
              <label htmlFor="contact-website">Website</label>
              <input
                id="contact-website"
                name="website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={form.website}
                onChange={(e) => setForm({ ...form, website: e.target.value })}
              />
            </div>

            <h2>Send an Enquiry</h2>
            <p className="form-lead-sub">
              Every submission is delivered directly to our team for prompt follow-up.
            </p>

            {submitError && (
              <div className="alert-banner alert-banner--error" role="alert">
                <div>
                  <strong>Delivery Error:</strong> {submitError}
                </div>
                <div className="alert-banner__actions">
                  <button type="submit" className="btn btn-sm btn-gold">
                    Retry
                  </button>
                </div>
              </div>
            )}

            <div className="form-grid-2">
              <div className="form-group">
                <label htmlFor="c-name">
                  Customer Name <span className="req">*</span>
                </label>
                <input
                  id="c-name"
                  type="text"
                  value={form.name}
                  onChange={(e) => {
                    setFieldErrors((p) => ({ ...p, name: '' }));
                    setForm({ ...form, name: e.target.value });
                  }}
                  placeholder="Your full name"
                />
                {fieldErrors.name && <p className="field-error">{fieldErrors.name}</p>}
              </div>

              <div className="form-group">
                <label htmlFor="c-company">
                  Company / Organisation <span className="req">*</span>
                </label>
                <input
                  id="c-company"
                  type="text"
                  value={form.company}
                  onChange={(e) => {
                    setFieldErrors((p) => ({ ...p, company: '' }));
                    setForm({ ...form, company: e.target.value });
                  }}
                  placeholder="Company or event name"
                />
                {fieldErrors.company && <p className="field-error">{fieldErrors.company}</p>}
              </div>
            </div>

            <div className="form-grid-2">
              <div className="form-group">
                <label htmlFor="c-phone">
                  Mobile Number <span className="req">*</span>
                </label>
                <input
                  id="c-phone"
                  type="tel"
                  value={form.phone}
                  onChange={(e) => {
                    setFieldErrors((p) => ({ ...p, phone: '' }));
                    setForm({ ...form, phone: e.target.value });
                  }}
                  placeholder="10-digit mobile number"
                />
                {fieldErrors.phone && <p className="field-error">{fieldErrors.phone}</p>}
              </div>

              <div className="form-group">
                <label htmlFor="c-email">
                  Email Address <span className="req">*</span>
                </label>
                <input
                  id="c-email"
                  type="email"
                  value={form.email}
                  onChange={(e) => {
                    setFieldErrors((p) => ({ ...p, email: '' }));
                    setForm({ ...form, email: e.target.value });
                  }}
                  placeholder="name@company.com"
                />
                {fieldErrors.email && <p className="field-error">{fieldErrors.email}</p>}
              </div>
            </div>

            <div className="form-grid-2">
              <div className="form-group">
                <label htmlFor="c-category">Food Packet Category</label>
                <select
                  id="c-category"
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                >
                  {PACKET_CATEGORIES.map((c) => (
                    <option key={c.id} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                  <option value="Multiple Categories">Multiple Categories</option>
                </select>
              </div>

              <div className="form-group">
                <label htmlFor="c-quantity">Required Quantity</label>
                <input
                  id="c-quantity"
                  type="number"
                  min="1"
                  value={form.quantity}
                  onChange={(e) => setForm({ ...form, quantity: e.target.value })}
                  placeholder="e.g., 200"
                />
              </div>
            </div>

            <div className="form-grid-2">
              <div className="form-group">
                <label htmlFor="c-date">Delivery Date</label>
                <input
                  id="c-date"
                  type="date"
                  value={form.deliveryDate}
                  onChange={(e) => setForm({ ...form, deliveryDate: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label htmlFor="c-location">Delivery Location</label>
                <input
                  id="c-location"
                  type="text"
                  value={form.deliveryLocation}
                  onChange={(e) => setForm({ ...form, deliveryLocation: e.target.value })}
                  placeholder="City, area, or venue"
                />
              </div>
            </div>

            <div className="form-group">
              <label htmlFor="c-notes">
                Additional Requirements <span className="req">*</span>
              </label>
              <textarea
                id="c-notes"
                rows="3"
                value={form.notes}
                onChange={(e) => {
                  setFieldErrors((p) => ({ ...p, notes: '' }));
                  setForm({ ...form, notes: e.target.value });
                }}
                placeholder="Tell us about your menu preferences, timings, or recurring supply needs..."
              />
              {fieldErrors.notes && <p className="field-error">{fieldErrors.notes}</p>}
            </div>

            <button
              type="submit"
              className="btn btn-gold btn-lg"
              style={{ width: '100%', marginTop: '0.75rem' }}
              disabled={isSubmitting}
            >
              {isSubmitting ? 'Sending Enquiry…' : 'Submit Enquiry'}
              <ArrowRightIcon size={16} />
            </button>
          </form>
        </div>
      </section>
    </>
  );
}
