import { useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  HOW_IT_WORKS_STEPS,
  INDUSTRIES,
  PACKAGING_GALLERY,
  PACKET_CATEGORIES,
  REAL_DISH_GALLERY,
  TRUST_PILLARS,
} from '../data/catalog.js';
import {
  ArrowRightIcon,
  ClockIcon,
  IndustryIcon,
  LayersIcon,
  LeafIcon,
  ShieldCheckIcon,
  WhatsAppIcon,
} from '../components/Icons.jsx';
import { buildWhatsAppUrl } from '../utils/config.js';

const PILLAR_ICONS = [LeafIcon, ShieldCheckIcon, ClockIcon, LayersIcon];

export default function HomePage({ config }) {
  const carouselRef = useRef(null);
  const [activeSlide, setActiveSlide] = useState(0);
  const whatsappUrl = buildWhatsAppUrl(config.whatsappNumber);

  const scrollCarousel = (dir) => {
    const el = carouselRef.current;
    if (!el) return;
    const cardWidth = el.firstElementChild?.getBoundingClientRect().width || 300;
    const nextIdx = Math.max(0, Math.min(PACKET_CATEGORIES.length - 1, activeSlide + dir));
    setActiveSlide(nextIdx);
    el.scrollTo({ left: nextIdx * (cardWidth + 24), behavior: 'smooth' });
  };

  const handleCarouselScroll = () => {
    const el = carouselRef.current;
    if (!el) return;
    const cardWidth = (el.firstElementChild?.getBoundingClientRect().width || 300) + 24;
    const idx = Math.round(el.scrollLeft / cardWidth);
    if (idx !== activeSlide) setActiveSlide(idx);
  };

  return (
    <>
      {/* HERO SECTION */}
      <section className="hero-section">
        <div className="container hero-grid">
          <div className="hero-copy hero-animate">
            <span className="section-eyebrow">Bulk Food Packet Solutions</span>
            <h1 className="hero-title">
              Fresh, Hygienic Food Packets for Businesses &amp; Events.
            </h1>
            <p className="hero-subtitle">
              Ready-to-serve, nutritious and customised meal packets for corporates,
              industries, institutions and large gatherings.
            </p>
            <div className="hero-ctas">
              <Link to="/quote" className="btn btn-gold btn-lg">
                Request a Bulk Quote
                <ArrowRightIcon size={17} />
              </Link>
              <Link to="/food-packets" className="btn btn-navy-outline btn-lg">
                Explore Food Packets
              </Link>
            </div>
          </div>

          <div className="hero-media hero-media-animate">
            <div className="hero-image-frame">
              <img
                src="/images/hero-meal-packet.jpg"
                alt="Freshly packed Indian compartment meal packet with rice, dal, rotis, sabzi, and salad"
                width="1600"
                height="900"
                fetchPriority="high"
              />
              <div className="hero-badge-seal">
                <img src="/assets/ng-logo.png" alt="Nirgangaa Food Zone NG" width="44" height="44" />
                <div>
                  <strong>Custom Bulk Orders</strong>
                  <span>Breakfast &bull; Lunch &bull; Snacks</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Trust Indicators Bar */}
        <div className="container trust-strip">
          {TRUST_PILLARS.map((item, idx) => {
            const Icon = PILLAR_ICONS[idx % PILLAR_ICONS.length];
            return (
              <div key={item.title} className="trust-item">
                <span className="trust-icon">
                  <Icon size={20} />
                </span>
                <div>
                  <strong>{item.title}</strong>
                  <span>{item.desc}</span>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* FOOD PACKET CATEGORIES CAROUSEL */}
      <section className="section section-white">
        <div className="container">
          <div className="section-head-split reveal">
            <div>
              <span className="section-eyebrow">Our Food Packet Range</span>
              <h2 className="section-title">Choose the Right Food Packet for Every Requirement</h2>
            </div>
            <div className="carousel-controls" aria-label="Food category controls">
              <button
                type="button"
                className="carousel-btn"
                aria-label="Previous category"
                onClick={() => scrollCarousel(-1)}
              >
                &#8592;
              </button>
              <button
                type="button"
                className="carousel-btn"
                aria-label="Next category"
                onClick={() => scrollCarousel(1)}
              >
                &#8594;
              </button>
            </div>
          </div>

          <div
            ref={carouselRef}
            className="category-carousel reveal"
            onScroll={handleCarouselScroll}
          >
            {PACKET_CATEGORIES.map((cat) => (
              <article key={cat.id} className="packet-card">
                <div className="packet-card__img-wrap">
                  <img
                    src={cat.image}
                    alt={cat.imageAlt}
                    loading="lazy"
                    width="1000"
                    height="750"
                  />
                </div>
                <div className="packet-card__body">
                  <h3>{cat.name}</h3>
                  <p>{cat.shortDesc}</p>
                  <div className="packet-card__actions">
                    <Link
                      to={`/food-packets#${cat.id}`}
                      className="card-text-link"
                    >
                      Explore Options <ArrowRightIcon size={15} />
                    </Link>
                    <Link
                      to={`/quote?category=${cat.id}`}
                      className="btn btn-sm btn-navy-outline"
                    >
                      Get Quote
                    </Link>
                  </div>
                </div>
              </article>
            ))}
          </div>

          <div className="carousel-dots" aria-hidden="true">
            {PACKET_CATEGORIES.map((cat, idx) => (
              <span
                key={cat.id}
                className={`carousel-dot${activeSlide === idx ? ' is-active' : ''}`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* REAL INDIAN DISHES SHOWCASE */}
      <section className="section section-cream">
        <div className="container">
          <div className="section-head-center reveal">
            <span className="section-eyebrow">Freshly Prepared Indian Menus</span>
            <h2 className="section-title">Real Dishes Packed for Corporate &amp; Event Supply</h2>
            <p className="section-subtitle">
              Illustrative breakfast, lunch, and snack options prepared fresh in batches and confirmed to your organisation&apos;s menu preferences.
            </p>
          </div>

          <div className="dish-grid reveal">
            {REAL_DISH_GALLERY.map((dish) => (
              <figure key={dish.title} className="dish-card">
                <div className="dish-card__img">
                  <img
                    src={dish.image}
                    alt={dish.alt}
                    loading="lazy"
                  />
                </div>
                <figcaption>
                  <span className="dish-cat">{dish.category}</span>
                  <h3>{dish.title}</h3>
                  <span className="dish-credit">{dish.credit}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* INDUSTRIES SERVED */}
      <section className="section section-navy">
        <div className="container">
          <div className="section-head-split reveal">
            <div>
              <span className="section-eyebrow section-eyebrow--gold">Who We Serve</span>
              <h2 className="section-title section-title--white">
                Trusted Food Packet Partner Across Industries
              </h2>
            </div>
            <Link to="/industries" className="btn btn-gold-outline">
              Explore All Industries
              <ArrowRightIcon size={15} />
            </Link>
          </div>

          <div className="industries-grid reveal">
            {INDUSTRIES.map((ind) => (
              <Link
                key={ind.id}
                to={`/quote?industry=${ind.id}`}
                className="industry-tile"
              >
                <span className="industry-tile__icon">
                  <IndustryIcon id={ind.id} size={22} />
                </span>
                <h3>{ind.name}</h3>
                <p>{ind.description}</p>
                <span className="industry-tile__cta">
                  Request Quote <ArrowRightIcon size={14} />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* HOW IT WORKS TIMELINE */}
      <section className="section section-white">
        <div className="container">
          <div className="section-head-center reveal">
            <span className="section-eyebrow">Simple B2B Ordering</span>
            <h2 className="section-title">How Your Bulk Order Moves from Enquiry to Delivery</h2>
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

      {/* PACKAGING & PREPARATION GALLERY */}
      <section className="section section-cream">
        <div className="container">
          <div className="section-head-center reveal">
            <span className="section-eyebrow">Hygienic Preparation &amp; Packaging</span>
            <h2 className="section-title">Why Choose Nirgangaa Food Zone?</h2>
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

      {/* FINAL BULK QUOTATION CTA */}
      <section className="section section-white">
        <div className="container">
          <div className="cta-banner reveal">
            <div className="cta-banner__content">
              <span className="section-eyebrow section-eyebrow--gold">Ready to Order in Bulk?</span>
              <h2>Plan Your Next Bulk Food Packet Requirement</h2>
              <p>
                Share your packet type, expected count, and delivery schedule. Our team will review your requirement and provide a tailored quotation.
              </p>
            </div>
            <div className="cta-banner__actions">
              <Link to="/quote" className="btn btn-gold btn-lg">
                Request a Bulk Quote
                <ArrowRightIcon size={16} />
              </Link>
              {whatsappUrl ? (
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-white-outline btn-lg"
                >
                  <WhatsAppIcon size={17} />
                  Chat on WhatsApp
                </a>
              ) : (
                <Link to="/contact" className="btn btn-white-outline btn-lg">
                  Contact Us Directly
                </Link>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
