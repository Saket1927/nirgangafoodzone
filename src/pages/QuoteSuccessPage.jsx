import { Link, useLocation } from 'react-router-dom';
import { CheckCircleIcon, WhatsAppIcon } from '../components/Icons.jsx';
import { buildWhatsAppUrl } from '../utils/config.js';

export default function QuoteSuccessPage({ config }) {
  const location = useLocation();
  const state = location.state || {};

  // Never display false confirmation if navigated directly without confirmed backend response
  if (!state.confirmed) {
    return (
      <section className="section section-cream success-section">
        <div className="container success-card">
          <span className="section-eyebrow">Quotation Builder</span>
          <h1>No Submitted Enquiry Found</h1>
          <p>
            Please fill out our bulk quotation form so our team receives your complete food packet requirements.
          </p>
          <div className="success-actions">
            <Link to="/quote" className="btn btn-gold btn-lg">
              Go to Quotation Form
            </Link>
            <Link to="/" className="btn btn-navy-outline btn-lg">
              Back to Home
            </Link>
          </div>
        </div>
      </section>
    );
  }

  const catText = Array.isArray(state.categories) && state.categories.length
    ? state.categories.join(', ')
    : 'Food Packets';
  const waMsg = `Hello Nirgangaa Food Zone, I just submitted enquiry ${state.enquiryId || ''} for ${catText}${state.quantity ? ` (${state.quantity} packets)` : ''}. Please share the quotation.`;
  const waUrl = buildWhatsAppUrl(config.whatsappNumber, waMsg);

  return (
    <section className="section section-cream success-section">
      <div className="container success-card">
        <span className="success-icon-badge" aria-hidden="true">
          <CheckCircleIcon size={34} />
        </span>
        <span className="section-eyebrow">Enquiry Confirmed</span>
        <h1>Thank You! Your Requirement Has Been Received.</h1>
        <p>
          Our team will review your requirements and get back to you with a tailored quotation.
        </p>

        {state.enquiryId && (
          <div className="success-ref">
            <span>Reference ID: <strong>{state.enquiryId}</strong></span>
            {state.submittedAt && <span>Submitted: {state.submittedAt}</span>}
          </div>
        )}

        <div className="success-actions">
          {waUrl && (
            <a
              href={waUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-gold btn-lg"
            >
              <WhatsAppIcon size={18} />
              Chat on WhatsApp
            </a>
          )}
          <Link to="/" className="btn btn-navy-outline btn-lg">
            Back to Home
          </Link>
        </div>
      </div>
    </section>
  );
}
