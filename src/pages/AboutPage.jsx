import { Link } from 'react-router-dom';
import { HOW_IT_WORKS_STEPS, PACKAGING_GALLERY } from '../data/catalog.js';
import { ArrowRightIcon, CheckCircleIcon } from '../components/Icons.jsx';

export default function AboutPage() {
  return (
    <>
      <section className="page-hero">
        <div className="container">
          <span className="section-eyebrow">About Nirgangaa Food Zone</span>
          <h1 className="page-title">Your Food Packet Partner for Businesses &amp; Events.</h1>
          <p className="page-subtitle">
            Dedicated to fresh, hygienic, and dependable bulk food-packet supply for corporate offices, industrial units, institutions, and large-scale events.
          </p>
        </div>
      </section>

      <section className="section section-white">
        <div className="container about-split">
          <div className="about-split__media reveal">
            <img
              src="/images/gallery-kitchen-prep.jpg"
              alt="Hygienic commercial kitchen preparation and portioning into compartment food packets"
              loading="lazy"
            />
          </div>

          <div className="about-split__body reveal">
            <span className="section-eyebrow">Focused on Bulk Food Packets</span>
            <h2>Structured Preparation for Organisations &amp; Gatherings</h2>
            <p>
              Nirgangaa Food Zone is built around one clear purpose: preparing and delivering ready-to-serve food packets that organisations can rely on—every morning, every shift, and every event.
            </p>
            <p>
              Unlike conventional dining or buffet catering, our workflow focuses on portion consistency, food-grade compartment packaging, and coordinated dispatch so large groups can be served smoothly with minimal setup.
            </p>

            <ul className="about-checklist">
              <li>
                <CheckCircleIcon size={18} />
                <span>Fresh batch cooking timed closely to your delivery schedule</span>
              </li>
              <li>
                <CheckCircleIcon size={18} />
                <span>Hygienic preparation and sealed, tamper-evident meal containers</span>
              </li>
              <li>
                <CheckCircleIcon size={18} />
                <span>Customised menus and portion formats for businesses and events</span>
              </li>
              <li>
                <CheckCircleIcon size={18} />
                <span>Dedicated support for corporate, factory, institutional, and tour orders</span>
              </li>
            </ul>

            <div className="about-actions">
              <Link to="/quote" className="btn btn-gold btn-lg">
                Request a Bulk Quote
                <ArrowRightIcon size={16} />
              </Link>
              <Link to="/food-packets" className="btn btn-navy-outline btn-lg">
                View Packet Categories
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="section section-cream">
        <div className="container">
          <div className="section-head-center reveal">
            <span className="section-eyebrow">Kitchen &amp; Packaging Standards</span>
            <h2 className="section-title">From Kitchen Line to Your Location</h2>
          </div>

          <div className="gallery-grid reveal">
            {PACKAGING_GALLERY.map((item) => (
              <figure key={item.title} className="gallery-card">
                <div className="gallery-card__img">
                  <img src={item.image} alt={item.alt} loading="lazy" />
                </div>
                <figcaption>
                  <h3>{item.title}</h3>
                  <p>{item.caption}</p>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      <section className="section section-white">
        <div className="container">
          <div className="section-head-center reveal">
            <span className="section-eyebrow">How It Works</span>
            <h2 className="section-title">Four Simple Steps to Confirm Your Bulk Order</h2>
          </div>

          <ol className="process-timeline reveal">
            {HOW_IT_WORKS_STEPS.map((item) => (
              <li key={item.step} className="process-step">
                <span className="process-step__num">{item.step}</span>
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}
