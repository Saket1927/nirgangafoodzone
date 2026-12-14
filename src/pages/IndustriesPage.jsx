import { Link } from 'react-router-dom';
import { INDUSTRIES } from '../data/catalog.js';
import { ArrowRightIcon, IndustryIcon } from '../components/Icons.jsx';

export default function IndustriesPage() {
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <span className="section-eyebrow">Who We Serve</span>
          <h1 className="page-title">Industries We Serve</h1>
          <p className="page-subtitle">
            Dependable bulk breakfast, lunch, snack, and customised food packets tailored for offices, plants, institutions, and large gatherings. Select your sector below to prefill your quotation request.
          </p>
        </div>
      </section>

      <section className="section section-white">
        <div className="container">
          <div className="industries-page-grid">
            {INDUSTRIES.map((ind) => (
              <article key={ind.id} className="industry-page-card reveal">
                <div className="industry-page-card__head">
                  <span className="industry-page-card__icon">
                    <IndustryIcon id={ind.id} size={24} />
                  </span>
                  <span className="industry-page-card__badge">{ind.recommended}</span>
                </div>
                <h2>{ind.name}</h2>
                <p>{ind.description}</p>
                <Link
                  to={`/quote?industry=${ind.id}`}
                  className="btn btn-navy-outline industry-page-card__btn"
                >
                  Request a Quote
                  <ArrowRightIcon size={15} />
                </Link>
              </article>
            ))}
          </div>

          <div className="cta-banner cta-banner--compact reveal" style={{ marginTop: '4rem' }}>
            <div className="cta-banner__content">
              <h2>Planning Recurring Supply or a One-Time Bulk Order?</h2>
              <p>
                Tell us your packet requirements, schedule, and delivery location—our team will prepare a tailored quotation.
              </p>
            </div>
            <div className="cta-banner__actions">
              <Link to="/quote" className="btn btn-gold btn-lg">
                Build Your Quote
                <ArrowRightIcon size={16} />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
