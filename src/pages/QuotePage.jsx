import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { INDUSTRIES, PACKET_CATEGORIES, QUANTITY_SHORTCUTS } from '../data/catalog.js';
import { ArrowRightIcon, CheckCircleIcon, WhatsAppIcon } from '../components/Icons.jsx';
import NgLoader from '../components/NgLoader.jsx';
import { buildWhatsAppUrl } from '../utils/config.js';

const STEPS = [
  { num: 1, label: 'Food Requirement' },
  { num: 2, label: 'Menu Preferences' },
  { num: 3, label: 'Quantity & Delivery' },
  { num: 4, label: 'Contact Details' },
];

export default function QuotePage({ config }) {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const initialCategory = searchParams.get('category');
  const initialIndustry = searchParams.get('industry');

  const validInitialCat = PACKET_CATEGORIES.some((c) => c.id === initialCategory)
    ? [initialCategory]
    : ['lunch'];

  const matchedIndustry = INDUSTRIES.find((i) => i.id === initialIndustry)?.name || '';

  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    categories: validInitialCat,
    menuItems: [],
    dietary: 'Pure Vegetarian',
    customMenuNote: '',
    quantity: '100',
    deliveryDate: '',
    deliveryTime: '',
    deliveryLocation: '',
    industry: matchedIndustry,
    company: '',
    name: '',
    phone: '',
    email: '',
    notes: '',
    website: '', // Honeypot
  });

  const [fieldErrors, setFieldErrors] = useState({});
  const [submitError, setSubmitError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    if (initialCategory && PACKET_CATEGORIES.some((c) => c.id === initialCategory)) {
      setForm((prev) => ({
        ...prev,
        categories: prev.categories.includes(initialCategory)
          ? prev.categories
          : [...prev.categories, initialCategory],
      }));
    }
    if (matchedIndustry) {
      setForm((prev) => ({ ...prev, industry: matchedIndustry }));
    }
  }, [initialCategory, matchedIndustry]);

  const toggleCategory = (id) => {
    setFieldErrors((prev) => ({ ...prev, categories: '' }));
    setForm((prev) => {
      const exists = prev.categories.includes(id);
      const next = exists
        ? prev.categories.filter((c) => c !== id)
        : [...prev.categories, id];
      return { ...prev, categories: next };
    });
  };

  const toggleMenuItem = (item) => {
    setForm((prev) => {
      const exists = prev.menuItems.includes(item);
      const next = exists
        ? prev.menuItems.filter((m) => m !== item)
        : [...prev.menuItems, item];
      return { ...prev, menuItems: next };
    });
  };

  const selectedCategoryObjects = PACKET_CATEGORIES.filter((c) =>
    form.categories.includes(c.id)
  );

  const validateStep = (targetStep) => {
    const errs = {};
    if (targetStep >= 1 && form.categories.length === 0) {
      errs.categories = 'Please select at least one food packet category.';
    }
    if (targetStep >= 3) {
      const qtyNum = Number(String(form.quantity).replace('+', ''));
      if (!form.quantity || Number.isNaN(qtyNum) || qtyNum < 1) {
        errs.quantity = 'Please enter the required number of packets.';
      }
      if (!form.deliveryDate) {
        errs.deliveryDate = 'Please select the required delivery date.';
      }
      if (form.deliveryLocation.trim().length < 2) {
        errs.deliveryLocation = 'Please enter the delivery location.';
      }
      if (form.company.trim().length < 2) {
        errs.company = 'Please enter your organisation or event name.';
      }
    }
    if (targetStep >= 4) {
      if (form.name.trim().length < 2) {
        errs.name = 'Please enter contact person name.';
      }
      const digits = form.phone.replace(/\D/g, '');
      if (digits.length < 10 || digits.length > 15) {
        errs.phone = 'Please enter a valid 10–15 digit mobile number.';
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
        errs.email = 'Please enter a valid email address.';
      }
    }
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  };

  const goNext = () => {
    if (validateStep(step)) {
      setStep((s) => Math.min(4, s + 1));
    }
  };

  const goPrev = () => {
    setSubmitError('');
    setStep((s) => Math.max(1, s - 1));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitError('');
    if (!validateStep(4)) return;

    setIsSubmitting(true);

    const categoryNames = selectedCategoryObjects.map((c) => c.name);
    const combinedNotes = [form.customMenuNote, form.notes]
      .map((s) => s.trim())
      .filter(Boolean)
      .join(' | ');

    const payload = {
      enquiryType: 'quote',
      name: form.name.trim(),
      company: form.company.trim(),
      phone: form.phone.trim(),
      email: form.email.trim(),
      industry: form.industry,
      categories: categoryNames,
      menuItems: form.menuItems,
      dietary: form.dietary,
      quantity: String(form.quantity).replace('+', ''),
      deliveryDate: form.deliveryDate,
      deliveryTime: form.deliveryTime,
      deliveryLocation: form.deliveryLocation.trim(),
      notes: combinedNotes,
      website: form.website,
    };

    try {
      const resp = await fetch('/api/enquiry', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      const result = await resp.json().catch(() => ({}));

      if (!resp.ok || !result.ok) {
        if (result.fieldErrors) {
          setFieldErrors(result.fieldErrors);
        }
        setSubmitError(
          result.error ||
            'Unable to submit your quotation request right now. Your details are preserved—please try again.'
        );
        return;
      }

      navigate('/quote-success', {
        state: {
          confirmed: true,
          enquiryId: result.enquiryId,
          submittedAt: result.submittedAt,
          categories: categoryNames,
          quantity: form.quantity,
          company: form.company,
        },
      });
    } catch {
      setSubmitError(
        'Network error while sending your enquiry. Your details are preserved—please check your connection and retry.'
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const categoryLabel = selectedCategoryObjects.map((c) => c.name).join(', ') || 'Food Packets';
  const waText = `Hello Nirgangaa Food Zone, I would like a bulk quotation for ${categoryLabel} (Quantity: ${form.quantity || 'TBD'}${form.deliveryLocation ? `, Location: ${form.deliveryLocation}` : ''}).`;
  const waUrl = buildWhatsAppUrl(config.whatsappNumber, waText);

  const todayIso = new Date().toISOString().split('T')[0];

  return (
    <>
      <section className="page-hero page-hero--compact">
        <div className="container">
          <span className="section-eyebrow">Bulk Quotation Builder</span>
          <h1 className="page-title">Build Your Food Packet Quote</h1>
          <p className="page-subtitle">
            Select your food packet categories, menu preferences, packet count, and delivery details. Our team reviews every requirement and responds with confirmed pricing.
          </p>
        </div>
      </section>

      <section className="section section-white">
        <div className="container quote-container">
          {/* Progress Indicator */}
          <ol className="quote-progress" aria-label="Quotation steps">
            {STEPS.map((s) => (
              <li
                key={s.num}
                className={`quote-progress__step${
                  step === s.num ? ' is-active' : step > s.num ? ' is-done' : ''
                }`}
              >
                <button
                  type="button"
                  onClick={() => {
                    if (s.num < step || validateStep(step)) {
                      setStep(s.num);
                    }
                  }}
                >
                  <span className="quote-progress__num">
                    {step > s.num ? '✓' : `0${s.num}`}
                  </span>
                  <span className="quote-progress__label">{s.label}</span>
                </button>
              </li>
            ))}
          </ol>

          <form className="quote-card" onSubmit={handleSubmit} noValidate>
            {isSubmitting && (
              <div className="form-loader-overlay">
                <NgLoader
                  size="lg"
                  variant="cream"
                  label="Submitting your quotation request to Nirgangaa Food Zone…"
                />
              </div>
            )}

            {/* Honeypot spam protection */}
            <div className="visually-hidden" aria-hidden="true">
              <label htmlFor="quote-website">Website</label>
              <input
                id="quote-website"
                name="website"
                type="text"
                tabIndex={-1}
                autoComplete="off"
                value={form.website}
                onChange={(e) => setForm({ ...form, website: e.target.value })}
              />
            </div>

            {submitError && (
              <div className="alert-banner alert-banner--error" role="alert">
                <div>
                  <strong>Submission Not Completed:</strong> {submitError}
                </div>
                <div className="alert-banner__actions">
                  <button type="submit" className="btn btn-sm btn-gold">
                    Retry Submission
                  </button>
                  {waUrl && (
                    <a
                      href={waUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="btn btn-sm btn-navy-outline"
                    >
                      <WhatsAppIcon size={15} /> Send via WhatsApp
                    </a>
                  )}
                </div>
              </div>
            )}

            {/* STEP 1 */}
            {step === 1 && (
              <div className="step-pane" key="step-1">
                <div className="step-pane__head">
                  <h2>Step 1: Select Food Requirement</h2>
                  <p>Choose one or more food packet categories for your bulk order.</p>
                </div>

                <div className="quote-category-grid">
                  {PACKET_CATEGORIES.map((cat) => {
                    const selected = form.categories.includes(cat.id);
                    return (
                      <button
                        key={cat.id}
                        type="button"
                        onClick={() => toggleCategory(cat.id)}
                        className={`quote-cat-tile${selected ? ' is-selected' : ''}`}
                        aria-pressed={selected}
                      >
                        <img src={cat.image} alt={cat.name} />
                        <div className="quote-cat-tile__info">
                          <div className="quote-cat-tile__top">
                            <strong>{cat.name}</strong>
                            <span className="quote-check">
                              {selected ? <CheckCircleIcon size={18} /> : '+'}
                            </span>
                          </div>
                          <span>{cat.shortDesc}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>
                {fieldErrors.categories && (
                  <p className="field-error">{fieldErrors.categories}</p>
                )}

                <div className="step-footer">
                  <span className="step-helper">
                    Selected: <strong>{categoryLabel}</strong>
                  </span>
                  <button type="button" className="btn btn-gold btn-lg" onClick={goNext}>
                    Continue to Menu Preferences
                    <ArrowRightIcon size={16} />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 2 */}
            {step === 2 && (
              <div className="step-pane" key="step-2">
                <div className="step-pane__head">
                  <h2>Step 2: Select Menu Preferences</h2>
                  <p>
                    Pick preferred items for your selected categories (illustrative options—final menu confirmed with our team).
                  </p>
                </div>

                <div className="menu-pref-groups">
                  {selectedCategoryObjects.map((cat) => (
                    <div key={cat.id} className="menu-pref-group">
                      <h3>{cat.name}</h3>
                      <div className="chip-grid">
                        {cat.sampleItems.map((item) => {
                          const active = form.menuItems.includes(item);
                          return (
                            <button
                              key={item}
                              type="button"
                              onClick={() => toggleMenuItem(item)}
                              className={`choice-chip${active ? ' is-selected' : ''}`}
                              aria-pressed={active}
                            >
                              {active && <CheckCircleIcon size={15} />}
                              <span>{item}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="form-grid-2" style={{ marginTop: '1.5rem' }}>
                  <div className="form-group">
                    <label htmlFor="quote-dietary">Dietary Preference</label>
                    <select
                      id="quote-dietary"
                      value={form.dietary}
                      onChange={(e) => setForm({ ...form, dietary: e.target.value })}
                    >
                      <option value="Pure Vegetarian">Pure Vegetarian</option>
                      <option value="Jain (No Onion / No Garlic)">Jain (No Onion / No Garlic)</option>
                      <option value="Mixed / Customised">Mixed / Customised</option>
                    </select>
                  </div>

                  <div className="form-group">
                    <label htmlFor="quote-industry">Industry / Occasion</label>
                    <select
                      id="quote-industry"
                      value={form.industry}
                      onChange={(e) => setForm({ ...form, industry: e.target.value })}
                    >
                      <option value="">Select Industry / Occasion</option>
                      {INDUSTRIES.map((ind) => (
                        <option key={ind.id} value={ind.name}>
                          {ind.name}
                        </option>
                      ))}
                      <option value="Other Bulk Requirement">Other Bulk Requirement</option>
                    </select>
                  </div>
                </div>

                <div className="form-group" style={{ marginTop: '1rem' }}>
                  <label htmlFor="quote-custom-menu">
                    Custom Menu or Packaging Preferences (Optional)
                  </label>
                  <textarea
                    id="quote-custom-menu"
                    rows="3"
                    placeholder="e.g., Need separate sweet box, spice-level notes, eco-friendly tray preference..."
                    value={form.customMenuNote}
                    onChange={(e) =>
                      setForm({ ...form, customMenuNote: e.target.value })
                    }
                  />
                </div>

                <div className="step-footer">
                  <button type="button" className="btn btn-ghost" onClick={goPrev}>
                    &larr; Back
                  </button>
                  <button type="button" className="btn btn-gold btn-lg" onClick={goNext}>
                    Continue to Quantity &amp; Delivery
                    <ArrowRightIcon size={16} />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 3 */}
            {step === 3 && (
              <div className="step-pane" key="step-3">
                <div className="step-pane__head">
                  <h2>Step 3: Order Quantity &amp; Delivery</h2>
                  <p>Provide approximate packet volume and your scheduled delivery details.</p>
                </div>

                <div className="form-group">
                  <label htmlFor="quote-quantity">
                    Number of Food Packets <span className="req">*</span>
                  </label>
                  <div className="qty-shortcuts">
                    {QUANTITY_SHORTCUTS.map((q) => {
                      const numericVal = q.replace('+', '');
                      const active = String(form.quantity) === numericVal;
                      return (
                        <button
                          key={q}
                          type="button"
                          className={`qty-pill${active ? ' is-selected' : ''}`}
                          onClick={() => {
                            setFieldErrors((prev) => ({ ...prev, quantity: '' }));
                            setForm({ ...form, quantity: numericVal });
                          }}
                        >
                          {q}
                        </button>
                      );
                    })}
                  </div>
                  <input
                    id="quote-quantity"
                    type="number"
                    min="1"
                    placeholder="Enter exact packet count (e.g., 150)"
                    value={form.quantity}
                    onChange={(e) => {
                      setFieldErrors((prev) => ({ ...prev, quantity: '' }));
                      setForm({ ...form, quantity: e.target.value });
                    }}
                  />
                  {fieldErrors.quantity && (
                    <p className="field-error">{fieldErrors.quantity}</p>
                  )}
                </div>

                <div className="form-grid-2">
                  <div className="form-group">
                    <label htmlFor="quote-date">
                      Required Delivery Date <span className="req">*</span>
                    </label>
                    <input
                      id="quote-date"
                      type="date"
                      min={todayIso}
                      value={form.deliveryDate}
                      onChange={(e) => {
                        setFieldErrors((prev) => ({ ...prev, deliveryDate: '' }));
                        setForm({ ...form, deliveryDate: e.target.value });
                      }}
                    />
                    {fieldErrors.deliveryDate && (
                      <p className="field-error">{fieldErrors.deliveryDate}</p>
                    )}
                  </div>

                  <div className="form-group">
                    <label htmlFor="quote-time">Required Delivery Time</label>
                    <input
                      id="quote-time"
                      type="time"
                      value={form.deliveryTime}
                      onChange={(e) =>
                        setForm({ ...form, deliveryTime: e.target.value })
                      }
                    />
                  </div>
                </div>

                <div className="form-grid-2">
                  <div className="form-group">
                    <label htmlFor="quote-company">
                      Organisation / Event Name <span className="req">*</span>
                    </label>
                    <input
                      id="quote-company"
                      type="text"
                      placeholder="e.g., Apex Manufacturing Pvt. Ltd."
                      value={form.company}
                      onChange={(e) => {
                        setFieldErrors((prev) => ({ ...prev, company: '' }));
                        setForm({ ...form, company: e.target.value });
                      }}
                    />
                    {fieldErrors.company && (
                      <p className="field-error">{fieldErrors.company}</p>
                    )}
                  </div>

                  <div className="form-group">
                    <label htmlFor="quote-location">
                      Delivery Location <span className="req">*</span>
                    </label>
                    <input
                      id="quote-location"
                      type="text"
                      placeholder="Area, Industrial Estate, or Venue Address"
                      value={form.deliveryLocation}
                      onChange={(e) => {
                        setFieldErrors((prev) => ({ ...prev, deliveryLocation: '' }));
                        setForm({ ...form, deliveryLocation: e.target.value });
                      }}
                    />
                    {fieldErrors.deliveryLocation && (
                      <p className="field-error">{fieldErrors.deliveryLocation}</p>
                    )}
                  </div>
                </div>

                <div className="step-footer">
                  <button type="button" className="btn btn-ghost" onClick={goPrev}>
                    &larr; Back
                  </button>
                  <button type="button" className="btn btn-gold btn-lg" onClick={goNext}>
                    Continue to Contact Details
                    <ArrowRightIcon size={16} />
                  </button>
                </div>
              </div>
            )}

            {/* STEP 4 */}
            {step === 4 && (
              <div className="step-pane" key="step-4">
                <div className="step-pane__head">
                  <h2>Step 4: Contact Details &amp; Submit</h2>
                  <p>
                    Our team will review your requirements and share a customised bulk quotation—no automated placeholder pricing.
                  </p>
                </div>

                <div className="quote-summary-box">
                  <div>
                    <span>Categories</span>
                    <strong>{categoryLabel}</strong>
                  </div>
                  <div>
                    <span>Quantity</span>
                    <strong>{form.quantity || '—'} packets</strong>
                  </div>
                  <div>
                    <span>Delivery</span>
                    <strong>
                      {form.deliveryDate || '—'}
                      {form.deliveryTime ? ` at ${form.deliveryTime}` : ''}
                    </strong>
                  </div>
                  <div>
                    <span>Location</span>
                    <strong>{form.deliveryLocation || '—'}</strong>
                  </div>
                </div>

                <div className="form-grid-2">
                  <div className="form-group">
                    <label htmlFor="quote-name">
                      Contact Person&apos;s Name <span className="req">*</span>
                    </label>
                    <input
                      id="quote-name"
                      type="text"
                      placeholder="Full Name"
                      value={form.name}
                      onChange={(e) => {
                        setFieldErrors((prev) => ({ ...prev, name: '' }));
                        setForm({ ...form, name: e.target.value });
                      }}
                    />
                    {fieldErrors.name && (
                      <p className="field-error">{fieldErrors.name}</p>
                    )}
                  </div>

                  <div className="form-group">
                    <label htmlFor="quote-phone">
                      Mobile / WhatsApp Number <span className="req">*</span>
                    </label>
                    <input
                      id="quote-phone"
                      type="tel"
                      placeholder="10-digit mobile number"
                      value={form.phone}
                      onChange={(e) => {
                        setFieldErrors((prev) => ({ ...prev, phone: '' }));
                        setForm({ ...form, phone: e.target.value });
                      }}
                    />
                    {fieldErrors.phone && (
                      <p className="field-error">{fieldErrors.phone}</p>
                    )}
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="quote-email">
                    Email Address <span className="req">*</span>
                  </label>
                  <input
                    id="quote-email"
                    type="email"
                    placeholder="name@company.com"
                    value={form.email}
                    onChange={(e) => {
                      setFieldErrors((prev) => ({ ...prev, email: '' }));
                      setForm({ ...form, email: e.target.value });
                    }}
                  />
                  {fieldErrors.email && (
                    <p className="field-error">{fieldErrors.email}</p>
                  )}
                </div>

                <div className="form-group">
                  <label htmlFor="quote-notes">Additional Requirements (Optional)</label>
                  <textarea
                    id="quote-notes"
                    rows="3"
                    placeholder="Recurring schedule frequency, billing details, delivery gate instructions..."
                    value={form.notes}
                    onChange={(e) => setForm({ ...form, notes: e.target.value })}
                  />
                </div>

                <div className="step-footer">
                  <button type="button" className="btn btn-ghost" onClick={goPrev}>
                    &larr; Back
                  </button>
                  <button
                    type="submit"
                    className="btn btn-gold btn-lg"
                    disabled={isSubmitting}
                  >
                    {isSubmitting ? 'Submitting…' : 'Submit Quotation Request'}
                    <ArrowRightIcon size={16} />
                  </button>
                </div>
              </div>
            )}
          </form>
        </div>
      </section>
    </>
  );
}
